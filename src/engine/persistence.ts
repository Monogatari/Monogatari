import { $_, Platform, Space, SpaceAdapter, Text } from '@aegis-framework/artemis';
import { DateTime } from 'luxon';

import migrate from '../migrations';
import { getDesktopBridge } from '../lib/DesktopBridge';
import { FancyError } from '../lib/FancyError';
import { FileSystemStorage } from '../lib/FileSystemStorage';
import type { HistoryMap, LegacySaveData, SaveSlot, StateMap } from '../lib/types';
import type { GameSettings } from '../lib/types';
import type { StorageInterface, VisualNovelEngine } from '../lib/types/Monogatari';
import { captureGameScreenshot } from './ui';

// The lowest version IndexedDB opens a database at. A game whose Version
// reads as less (an empty Version, '0.0.0', text) uses this one instead.
const LOWEST_INDEXED_DB_VERSION = 1;

// Multipliers Artemis uses to turn 'major.minor.patch' into a number.
const VERSION_MULTIPLIERS = [1000000000000, 100000000, 10000];

type UpgradeCallbacks = { storage?: (oldData: unknown) => unknown; replaceStorage?: boolean };

// The last error a game's upgrade function threw, so the dialog that says the
// storage couldn't open can name it.
let lastUpgradeError: unknown = null;

// ============================================================================
// Game Object / State Snapshot
// ============================================================================

/**
 * Get all the relevant information of the game state.
 * Named `gameObject` to avoid collision with JS `Object`.
 *
 * @returns An object containing the current histories, state and storage variables.
 */
export const gameObject = (engine: VisualNovelEngine): { history: HistoryMap; state: StateMap; storage: unknown } => {
  return {
    history: engine.history(),
    state: engine.state(),
    storage: engine.storage(),
  };
};

// ============================================================================
// Save
// ============================================================================

/**
 * Run every action's and component's onSave () hook for a slot that has just
 * been written. A hook that fails is logged; the save itself already happened.
 */
const runSaveHooks = async (engine: VisualNovelEngine, slot: SaveSlot): Promise<void> => {
  const hooks = [
    ...engine.actions().map((action) => ({ name: action.id, run: () => action.onSave(slot) })),
    ...engine.components().map((component) => ({ name: component.tag, run: () => component.onSave(slot) })),
  ];

  await Promise.all(hooks.map(async (hook) => {
    try {
      await hook.run();
    } catch (error) {
      console.error(`The onSave () of ${hook.name} failed after saving "${slot.key}":`, error);
    }
  }));
};

export const saveTo = async (engine: VisualNovelEngine, prefix = 'SaveLabel', id: number | null = null, name: string | null = null): Promise<unknown> => {
  // Check if the player is actually playing
  if (!engine.global('playing')) {
    return;
  }

  const now = DateTime.now();
  const date = now.toISO();
  const timestamp = now.toMillis();
  const gameData = gameObject(engine);

  // A save made without a name (an autosave, or saveTo () from code) is named
  // after its date and time, written like the save screen's default name.
  if (name === null || name.trim() === '') {
    name = now.toLocaleString(DateTime.DATETIME_MED_WITH_SECONDS);
  }

  let image = '';

  const backgroundState = engine.state('background');
  const sceneState = engine.state('scene');

  if (backgroundState) {
    image = backgroundState.split(' ')[2];
  } else if (sceneState) {
    image = sceneState.split(' ')[2];
  }

  const slotKey = `${engine.setting(prefix)}_${id || timestamp}`;

  let screenshot: string | undefined;

  if (engine.setting('Screenshots')) {
    try {
      // While a menu covers the game screen, use the picture the save screen
      // took of the game when it opened. Every save made in that visit
      // (autosaves included) shares it: the game hasn't moved on in between.
      // showScreen () drops it when the player leaves the save screen. When
      // the game screen shows, take a new picture.
      const gameScreenShows = engine.element().find('[data-screen="game"]').isVisible();
      let blob: Blob | null = null;

      if (engine._pendingScreenshot && !gameScreenShows) {
        blob = await engine._pendingScreenshot;
      } else {
        blob = await captureGameScreenshot(engine);
      }

      if (blob) {
        screenshot = await engine.onSaveScreenshot(slotKey, blob);
      }
    } catch (e) {
      engine.debug.warn('Screenshot capture failed:', e);
    }
  }

  const saveData: Record<string, unknown> = {
    name,
    date,
    image,
    game: gameData,
  };

  if (screenshot) {
    saveData.screenshot = screenshot;
  }

  const response = await engine.Storage.set(slotKey, saveData);

  await runSaveHooks(engine, { key: slotKey, value: saveData });

  if (response instanceof Response) {
    return Promise.resolve(response.json());
  }

  return Promise.resolve(response);
};

// ============================================================================
// Autosave
// ============================================================================

/**
 * The autosave slot to write next: the first empty one, or else the one that
 * was written longest ago. It's read from the storage each time, so the slots
 * go round in turn across visits, and a slot the player deleted is used first.
 */
export const nextAutoSaveSlot = async (engine: VisualNovelEngine): Promise<number> => {
  const label = engine.setting('AutoSaveLabel');
  const slots = Math.max(1, Math.floor(Number(engine.setting('Slots')) || 1));
  let oldestSlot = 1;
  let oldestTime = Infinity;

  for (let slot = 1; slot <= slots; slot++) {
    let saved: unknown;

    try {
      saved = await engine.Storage.get(`${label}_${slot}`);
    } catch {
      return slot;
    }

    if (typeof saved !== 'object' || saved === null) {
      return slot;
    }

    const time = DateTime.fromISO(String((saved as { date?: unknown }).date)).toMillis();
    const savedTime = Number.isNaN(time) ? -Infinity : time;

    if (savedTime < oldestTime) {
      oldestTime = savedTime;
      oldestSlot = slot;
    }
  }

  return oldestSlot;
};

/**
 * Save to the next autosave slot, when the player is in a game. The engine
 * calls it every `AutoSave` minutes.
 */
export const autoSave = async (engine: VisualNovelEngine): Promise<void> => {
  if (!engine.global('playing')) {
    return;
  }

  const slot = await nextAutoSaveSlot(engine);

  engine.debug.debug('Automatic save to slot', slot);

  await saveTo(engine, 'AutoSaveLabel', slot);

  engine.global('current_auto_save_slot', await nextAutoSaveSlot(engine));
};

// ============================================================================
// Reset
// ============================================================================

export const resetGame = (engine: VisualNovelEngine): Promise<unknown[]> => {
  // Stop autoplay
  engine.autoPlay(false);

  const skipSetting = engine.setting('Skip');

  if (skipSetting > 0) {
    engine.skip(false);
  }

  // Put the storage back to what the game declared before it started. This
  // replaces it instead of merging into it, so a variable the game created
  // while it was played doesn't stay for the next game or a loaded save.
  const storageStructure = engine.global('storageStructure');

  if (typeof storageStructure === 'string') {
    engine._storage = JSON.parse(storageStructure);
  }

  // Reset Conditions
  engine.state({
    step: 0,
    label: engine.setting('Label'),
  });

  engine.global('block', false);

  // Reset History
  for (const history of Object.keys(engine._history)) {
    engine._history[history] = [];
  }

  // Run the reset method of all the actions so each of them can reset
  // their own elements correctly
  const promises: Promise<unknown>[] = [];

  for (const action of engine.actions()) {
    promises.push(action.reset());
  }

  for (const component of engine.components()) {
    promises.push(component.onReset());
  }

  return Promise.all(promises);
};

// ============================================================================
// Upgrade
// ============================================================================

/**
 * Turn a version like '1.2.3' into the number Artemis opens a space at.
 */
const versionNumber = (version: string): number => {
  if (typeof version !== 'string' || version === '') {
    return 0;
  }

  const segments = version.split('.');
  let result = 0;

  for (let index = 0; index < Math.min(segments.length, VERSION_MULTIPLIERS.length); index++) {
    result += (parseInt(segments[index], 10) || 0) * VERSION_MULTIPLIERS[index];
  }

  return result;
};

/**
 * Turn a number Artemis opened a space at back into a version.
 */
const versionText = (number: number): string => {
  const major = Math.floor(number / VERSION_MULTIPLIERS[0]);
  const minor = Math.floor((number % VERSION_MULTIPLIERS[0]) / VERSION_MULTIPLIERS[1]);
  const patch = Math.floor((number % VERSION_MULTIPLIERS[1]) / VERSION_MULTIPLIERS[2]);

  return `${major}.${minor}.${patch}`;
};

/**
 * The storage space of the main save data, when it's an Artemis Space.
 */
const storageSpace = (engine: VisualNovelEngine): Space | null => {
  const storage = engine.Storage as unknown;

  return storage instanceof Space ? storage : null;
};

/**
 * Whether the storage space has been set up from the settings (it has a name).
 */
const storageIsSetUp = (engine: VisualNovelEngine): boolean => {
  const configuration = engine.Storage?.configuration() as { name?: string } | undefined;

  return typeof configuration?.name === 'string' && configuration.name !== '';
};

/**
 * Whether the storage space has been opened already. Upgrades registered after
 * that never run.
 */
const storageIsOpen = (engine: VisualNovelEngine): boolean => {
  const space = storageSpace(engine);

  return space !== null && typeof (space.adapter as { storage?: unknown }).storage !== 'undefined';
};

/**
 * Whether a value is a plain object, from this window or another one.
 */
const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/**
 * Run a game's upgrade inside IndexedDB's version change, where the database
 * can't be opened again: read every record with a cursor, pass them to the
 * game's function and write what it returns, all in the same transaction. A
 * function that throws aborts it, so the data and the version stay as they were.
 */
const upgradeIndexedDB = (adapter: { store: string; keyPath: string | null }, event: IDBVersionChangeEvent, callback: (oldData: unknown) => unknown, replace: boolean): Promise<void> => {
  const transaction = (event.target as IDBOpenDBRequest).transaction;

  if (transaction === null) {
    return Promise.reject(new Error('The IndexedDB version change has no transaction.'));
  }

  // A game that changed its Store setting: run the upgrade on the store the
  // database has, which is the one openStorage () goes on using.
  let storeName = adapter.store;

  if (!transaction.objectStoreNames.contains(storeName) && transaction.objectStoreNames.length === 1) {
    storeName = transaction.objectStoreNames[0];
  }

  const store = transaction.objectStore(storeName);

  return new Promise((resolve, reject) => {
    const fail = (error: unknown): void => {
      lastUpgradeError = error;
      reject(error);

      try {
        transaction.abort();
      } catch {
        // The transaction already finished
      }
    };

    const oldData: Record<string, unknown> = {};
    const cursorRequest = store.openCursor();

    cursorRequest.addEventListener('error', () => {
      fail(cursorRequest.error);
    });

    cursorRequest.addEventListener('success', () => {
      const cursor = cursorRequest.result;

      if (cursor !== null) {
        const value = cursor.value;

        if (adapter.keyPath !== null && isPlainObject(value)) {
          const copy = { ...value };
          delete copy[adapter.keyPath];
          oldData[String(value[adapter.keyPath] ?? cursor.key)] = copy;
        } else {
          oldData[String(cursor.key)] = value;
        }

        cursor.continue();
        return;
      }

      try {
        const newData = callback(oldData);

        if (newData instanceof Promise) {
          throw new Error('An upgrade\'s storage function must return the new data. With IndexedDB it can\'t return a promise.');
        }

        if (isPlainObject(newData)) {
          const newEntries = Object.entries(newData);

          if (replace) {
            const newKeys = new Set(newEntries.map(([key]) => key));

            for (const key of Object.keys(oldData)) {
              if (!newKeys.has(key)) {
                store.delete(key);
              }
            }
          }

          for (const [key, value] of newEntries) {
            if (adapter.keyPath !== null) {
              if (!isPlainObject(value)) {
                throw new Error(`The upgrade returned a value for "${key}" that isn't an object, which IndexedDB can't keep.`);
              }

              store.put({ ...value, [adapter.keyPath]: key });
            } else {
              store.put(value, key);
            }
          }
        }
      } catch (error) {
        fail(error);
        return;
      }

      transaction.addEventListener('complete', () => {
        resolve();
      });

      // A write IndexedDB refused aborts the version change too.
      transaction.addEventListener('abort', () => {
        if (lastUpgradeError === null) {
          lastUpgradeError = transaction.error;
        }

        reject(transaction.error);
      });
    });
  });
};

/**
 * Hand one of the game's upgrades to the storage space, which runs it when it
 * opens and finds data from the older version.
 */
const registerUpgrade = (engine: VisualNovelEngine, oldVersion: string, newVersion: string, callbacks: UpgradeCallbacks): void => {
  const callback = callbacks?.storage;

  if (typeof callback !== 'function') {
    return;
  }

  const replace = callbacks.replaceStorage === true;

  const upgradeResult = engine.Storage.upgrade(oldVersion, newVersion, async (...parameters: unknown[]) => {
    const [adapter, event] = parameters as [{ store: string; keyPath: string | null }, IDBVersionChangeEvent | undefined];

    // IndexedDB runs upgrades while it opens, and the space can't be read
    // until that's over: do the work on the version change itself.
    if (typeof event !== 'undefined') {
      return upgradeIndexedDB(adapter, event, callback, replace);
    }

    try {
      const oldData = await engine.Storage.getAll();
      const newData = await callback(oldData);

      if (typeof newData === 'object' && newData !== null) {
        const newEntries = Object.entries(newData as Record<string, unknown>);

        if (replace) {
          // Full replacement: remove keys absent from newData so
          // migrations that rename or delete fields take effect.
          const newKeys = new Set(newEntries.map(([k]) => k));

          for (const key of Object.keys(oldData)) {
            if (!newKeys.has(key)) {
              await engine.Storage.remove(key);
            }
          }
        }

        for (const [key, value] of newEntries) {
          await engine.Storage.set(key, value);
        }
      }
    } catch (error) {
      lastUpgradeError = error;
      throw error;
    }
  });

  Promise.resolve(upgradeResult).catch((error) => {
    engine.debug.warn(`This storage adapter can't run the upgrade from ${oldVersion} to ${newVersion}:`, error);
  });
};

/**
 * Register a function that converts the game's stored data when its Version
 * changes. It runs when the storage space opens, as monogatari.init () starts
 * the game, so it can be registered in any of the game's files before that.
 */
export const upgrade = (engine: VisualNovelEngine, oldVersion: string, newVersion: string, callbacks: UpgradeCallbacks): void => {
  engine._upgrade[`${oldVersion}::${newVersion}`] = callbacks;

  // The starter game sets the storage space up in js/options.js, when it
  // calls preferences (). An upgrade registered after that still reaches the
  // space as long as it hasn't opened. setupStorage () registers the others.
  if (storageIsSetUp(engine)) {
    if (storageIsOpen(engine)) {
      FancyError.show('engine:storage:upgrade_too_late', {
        oldVersion,
        newVersion,
      });

      return;
    }

    registerUpgrade(engine, oldVersion, newVersion, callbacks);
  }
};

// ============================================================================
// Storage Setup
// ============================================================================

/**
 * The name of the game's storage space, made from its Name setting. Artemis
 * Text.friendly () keeps only Latin letters, digits, '_' and '-', so a name
 * written in another script ('物語') would give an empty name: IndexedDB can't
 * open a database without one, and LocalStorage keys would have no prefix. Such
 * a name keeps its own letters instead, and a name made only of symbols is
 * named after their code points. Names with Latin letters are unchanged.
 */
export const storageName = (engine: VisualNovelEngine): string => {
  const name = String(engine.setting('Name') ?? '');
  const friendly = Text.friendly(name);

  if (friendly !== '') {
    return friendly;
  }

  const letters = name.normalize('NFKC').toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

  if (letters !== '') {
    return letters;
  }

  const codePoints = Array.from(name.trim()).map((character) => (character.codePointAt(0) ?? 0).toString(16));

  return codePoints.length > 0 ? `game-${codePoints.join('-')}` : '';
};

export const setupStorage = (engine: VisualNovelEngine): void => {
  // Check if an Adapter has been set or else, the global local storage
  // object will be used
  const storageSetting = engine.setting('Storage');

  if (storageSetting.Adapter.trim() !== '') {
    let adapter;
    const props: Record<string, unknown> = {};

    switch (storageSetting.Adapter) {
      case 'LocalStorage':
        adapter = SpaceAdapter.LocalStorage;
        break;

      case 'SessionStorage':
        adapter = SpaceAdapter.SessionStorage;
        break;

      case 'IndexedDB':
        adapter = SpaceAdapter.IndexedDB;
        props.keyPath = 'id';
        break;

      case 'RemoteStorage':
        adapter = SpaceAdapter.RemoteStorage;
        props.headers = {
          'Content-Type': 'application/json',
        };
        break;

      case 'FileSystem': {
        const bridge = getDesktopBridge();

        if (bridge) {
          const fsStorage = new FileSystemStorage(bridge);

          fsStorage.configuration({
            name: storageName(engine),
            version: engine.setting('Version') as string,
            store: storageSetting.Store,
          });

          engine.Storage = fsStorage as unknown as StorageInterface;
        } else {
          // Fall back to IndexedDB so the game remains functional. The
          // dialog that says so waits for openStorage (): in the starter game
          // this runs while js/options.js loads, before js/main.js turns the
          // debug dialogs on.
          adapter = SpaceAdapter.IndexedDB;
        }

        break;
      }

      default:
        adapter = SpaceAdapter.IndexedDB;
        break;
    }

    if (window.navigator && !Platform.desktopApp && !Platform.cordova) {
      if (window.navigator.storage && window.navigator.storage.persist) {
        window.navigator.storage.persist().then((persisted) => {
          if (persisted !== true) {
            console.warn('Persistent Storage permission has been denied. When your device gets low on storage, it may choose to delete your game files.');
          }
        }).catch((error) => {
          console.error(error);
        });
      }
    }

    if (!(engine.Storage instanceof FileSystemStorage)) {
      const space = new Space(adapter, {
        name: storageName(engine),
        version: engine.setting('Version') as string,
        store: storageSetting.Store,
        endpoint: storageSetting.Endpoint,
        props,
      } as ConstructorParameters<typeof Space>[1]);

      // IndexedDB refuses to open a database at a version below 1, so a game
      // with such a Version couldn't keep anything. openStorage () says so.
      if (space.adapter instanceof SpaceAdapter.IndexedDB && space.adapter.numericVersion < LOWEST_INDEXED_DB_VERSION) {
        space.adapter.numericVersion = LOWEST_INDEXED_DB_VERSION;
      }

      engine.Storage = space as unknown as StorageInterface;
    }
  }

  // Setup all the upgrade functions
  for (const upgrade of Object.keys(engine._upgrade)) {
    const [oldVersion, newVersion] = upgrade.split('::');

    registerUpgrade(engine, oldVersion, newVersion, engine._upgrade[upgrade]);
  }
};

// ============================================================================
// Storage Opening
// ============================================================================

/**
 * Open a database by its name, at whatever version it has, to read that version
 * and its stores. A database that doesn't exist isn't created.
 */
const readDatabase = (name: string): Promise<{ version: number; stores: string[] } | null> => {
  return new Promise((resolve) => {
    let request: IDBOpenDBRequest;

    try {
      request = window.indexedDB.open(name);
    } catch {
      resolve(null);
      return;
    }

    request.addEventListener('upgradeneeded', () => {
      // There's no database by that name: abort, so none is created.
      request.transaction?.abort();
    });

    request.addEventListener('success', () => {
      const database = request.result;
      const information = { version: database.version, stores: Array.from(database.objectStoreNames) };

      database.close();
      resolve(information);
    });

    request.addEventListener('error', (event) => {
      event.preventDefault();
      resolve(null);
    });
  });
};

/**
 * The highest version a LocalStorage space has keys for, when it's higher than
 * the version the game asks for.
 */
const higherLocalStorageVersion = (adapter: InstanceType<typeof SpaceAdapter.LocalStorage>): string | null => {
  if (adapter.name === '' || adapter.version === '') {
    return null;
  }

  const versionless = adapter.store !== '' ? `${adapter.name}::${adapter.store}::` : `${adapter.name}::`;
  let highest: string | null = null;
  let highestNumber = adapter.numericVersion;

  for (const key of Object.keys(window.localStorage)) {
    if (key.indexOf(versionless) !== 0) {
      continue;
    }

    const version = key.slice(versionless.length).split('_')[0];

    if (version.indexOf('::') > -1) {
      continue;
    }

    const number = versionNumber(version);

    if (number > highestNumber) {
      highest = version;
      highestNumber = number;
    }
  }

  return highest;
};

/**
 * Before 2.9.0, a Name without Latin letters gave the LocalStorage space no
 * name, so its keys had no prefix ('Settings', 'Save_1'). Copy those keys into
 * the space's own name the first time, so the players keep their saves. The
 * originals stay where they are.
 */
const copyUnprefixedLocalStorage = (engine: VisualNovelEngine, adapter: InstanceType<typeof SpaceAdapter.LocalStorage>): void => {
  if (Text.friendly(String(engine.setting('Name') ?? '')) !== '' || adapter.id === '') {
    return;
  }

  if (window.localStorage.getItem(`${adapter.id}Settings`) !== null || window.localStorage.getItem('Settings') === null) {
    return;
  }

  const slotPrefixes = [`${engine.setting('SaveLabel')}_`, `${engine.setting('AutoSaveLabel')}_`];

  const isSlot = (key: string): boolean => {
    return slotPrefixes.some((prefix) => key.indexOf(prefix) === 0 && /^\d+$/.test(key.slice(prefix.length)));
  };

  for (const key of Object.keys(window.localStorage)) {
    if (key === 'Settings' || isSlot(key)) {
      const value = window.localStorage.getItem(key);

      if (value !== null) {
        window.localStorage.setItem(`${adapter.id}${key}`, value);
      }
    }
  }
};

/**
 * Show why the storage space couldn't open.
 */
const showOpenError = (engine: VisualNovelEngine, adapterName: string, error: unknown): void => {
  if (lastUpgradeError !== null) {
    FancyError.show('engine:storage:upgrade_failed', {
      version: engine.setting('Version'),
      error: lastUpgradeError instanceof Error ? lastUpgradeError.message : String(lastUpgradeError),
    });

    return;
  }

  FancyError.show('engine:storage:open_failed', {
    adapter: adapterName,
    name: storageName(engine),
    version: engine.setting('Version'),
    error: error instanceof Error ? error.message : String(error),
  });
};

/**
 * Show a bar at the top of the game, like the one that announces new content,
 * with one of the interface's texts. A click on it runs the given function.
 */
const showStorageNotice = (engine: VisualNovelEngine, content: string, key: string, onClick: () => void): void => {
  // Quietly, when the game's element isn't on the page yet
  const element = engine.element(false, true);
  const selector = `[data-ui="broadcast"][data-content="${content}"]`;

  if (element.length === 0 || element.find(selector).length > 0) {
    return;
  }

  element.prepend(`
    <div data-ui="broadcast" data-content="${content}">
      <p data-string="${key}">${engine.string(key)}</p>
    </div>
  `);

  element.on('click', selector, onClick);
};

const removeStorageNotice = (engine: VisualNovelEngine, content: string): void => {
  engine.element(false, true).find(`[data-ui="broadcast"][data-content="${content}"]`).remove();
};

/**
 * Tell the player when another tab or window keeps the game's database open
 * in an older version, which holds this one's upgrade until it closes. Tabs
 * from 2.9.0 on close their connection by themselves (see
 * watchVersionChange ()), but older ones don't. The adapter opens the database
 * on its own, so its request is caught here, for that database's name only,
 * until stopWatching () runs.
 */
const watchBlockedOpen = (engine: VisualNovelEngine, name: string): (() => void) => {
  const factory = window.indexedDB;
  const ownOpen = Object.prototype.hasOwnProperty.call(factory, 'open');
  const originalOpen = factory.open;

  factory.open = (databaseName: string, version?: number): IDBOpenDBRequest => {
    const request = typeof version === 'undefined' ? originalOpen.call(factory, databaseName) : originalOpen.call(factory, databaseName, version);

    if (databaseName === name) {
      request.addEventListener('blocked', () => {
        showStorageNotice(engine, 'storage-blocked', 'StorageBlocked', () => {});
      });

      request.addEventListener('success', () => {
        removeStorageNotice(engine, 'storage-blocked');
      });
    }

    return request;
  };

  return () => {
    if (ownOpen) {
      factory.open = originalOpen;
    } else {
      delete (factory as { open?: unknown }).open;
    }
  };
};

/**
 * When a newer version of the game opens the database in another tab or
 * window, it has to upgrade it, which it can't do while this tab keeps its
 * connection. Close it and ask the player to reload: this tab's version can't
 * save into the upgraded database anyway.
 */
const watchVersionChange = (engine: VisualNovelEngine, database: unknown): void => {
  if (!(database instanceof IDBDatabase)) {
    return;
  }

  database.addEventListener('versionchange', () => {
    database.close();

    showStorageNotice(engine, 'storage-updated', 'StorageUpdated', () => {
      window.location.reload();
    });
  });
};

/**
 * Open the storage space before the game reads the player's preferences, and
 * deal with what would keep it from opening. When a released game's settings
 * changed in a way the stored data can't follow (a lower Version, another
 * Store), it goes on with the data the players already have and tells the
 * developer what to change back.
 */
export const openStorage = async (engine: VisualNovelEngine): Promise<void> => {
  const storageSetting = engine.setting('Storage');

  if (storageSetting.Adapter === 'FileSystem' && !(engine.Storage instanceof FileSystemStorage)) {
    FancyError.show('engine:storage:filesystem_no_bridge', {});
  }

  const space = storageSpace(engine);

  if (space === null || !storageIsSetUp(engine)) {
    return;
  }

  const adapter = space.adapter;

  if (adapter instanceof SpaceAdapter.IndexedDB) {
    if (versionNumber(engine.setting('Version') as string) < LOWEST_INDEXED_DB_VERSION) {
      FancyError.show('engine:storage:invalid_version', {
        version: engine.setting('Version'),
      });
    }

    const stopWatchingBlocked = watchBlockedOpen(engine, adapter.name);

    try {
      await space.open();
    } catch (error) {
      const stored = lastUpgradeError === null ? await readDatabase(adapter.name) : null;

      if (stored === null || stored.version <= adapter.numericVersion) {
        showOpenError(engine, 'IndexedDB', error);
        return;
      }

      // The game's Version went down since the players' data was saved.
      // Open the database at the version it has.
      adapter.numericVersion = stored.version;

      try {
        await space.open();
      } catch (retryError) {
        showOpenError(engine, 'IndexedDB', retryError);
        return;
      }

      FancyError.show('engine:storage:version_lowered', {
        version: engine.setting('Version'),
        storedVersion: versionText(stored.version),
      });
    } finally {
      stopWatchingBlocked();
    }

    const database = adapter.storage;

    watchVersionChange(engine, database);

    if (database instanceof IDBDatabase && !database.objectStoreNames.contains(adapter.store)) {
      const stores = Array.from(database.objectStoreNames);

      if (stores.length === 1) {
        // The Store setting changed since the players' data was saved: go on
        // with the store the database has.
        space.configuration({ store: stores[0] });
      }

      FancyError.show('engine:storage:store_not_found', {
        store: storageSetting.Store,
        storedStores: stores.join(', '),
        storeUsed: stores.length === 1 ? stores[0] : 'None. Nothing can be saved.',
      });
    }

    return;
  }

  // SessionStorage extends LocalStorage, and keeps nothing between visits.
  if (adapter instanceof SpaceAdapter.LocalStorage && !(adapter instanceof SpaceAdapter.SessionStorage)) {
    copyUnprefixedLocalStorage(engine, adapter);

    const higherVersion = higherLocalStorageVersion(adapter);

    if (higherVersion !== null) {
      // The game's Version went down since the players' data was saved: use
      // the keys of the version they have.
      space.configuration({ version: higherVersion });

      FancyError.show('engine:storage:version_lowered', {
        version: engine.setting('Version'),
        storedVersion: higherVersion,
      });
    }
  }

  try {
    await space.open();
  } catch (error) {
    showOpenError(engine, storageSetting.Adapter, error);
  }
};

// ============================================================================
// Load from Slot
// ============================================================================

/**
 * Load a slot from the storage. This will recover the state of the game
 * from what was saved in it.
 *
 * @param slot - The key with which the slot was saved on the storage
 */
export const loadFromSlot = async (engine: VisualNovelEngine, slot: string): Promise<void> => {
  document.body.style.cursor = 'wait';

  // Read and check the slot before anything changes, so a slot that can't be
  // loaded leaves the game the player is in as it was.
  let rawData: unknown;

  try {
    rawData = await engine.Storage.get(slot);
  } catch (error) {
    document.body.style.cursor = 'auto';

    FancyError.show('engine:storage:slot_not_found', {
      slot,
      error: error instanceof Error ? error.message : String(error),
    });

    throw error;
  }

  if (typeof rawData !== 'object' || rawData === null) {
    document.body.style.cursor = 'auto';

    FancyError.show('engine:storage:slot_not_found', {
      slot,
      error: 'The slot holds no saved game.',
    });

    throw new Error(`The slot "${slot}" holds no saved game.`);
  }

  const savedLabel = typeof (rawData as LegacySaveData).Engine !== 'undefined'
    ? (rawData as LegacySaveData).Engine!.Label
    : (rawData as LegacySaveData).game?.state?.label;

  if (typeof savedLabel !== 'string' || !Array.isArray(engine.script(savedLabel))) {
    document.body.style.cursor = 'auto';

    FancyError.show('engine:storage:slot_label_not_found', {
      slot,
      label: String(savedLabel),
      availableLabels: Object.keys(engine.script() as Record<string, unknown>),
    });

    throw new Error(`The save in "${slot}" is at the label "${String(savedLabel)}", which isn't in the script.`);
  }

  engine.global('playing', true);

  engine.trigger('willLoadGame');

  await resetGame(engine);

  engine.hideScreens();

  const data = rawData as LegacySaveData;

  // @Compatibility [<= v1.4.1]
  // Check if an older save format was used so we can transform
  // that information into the new format.
  if (typeof data.Engine !== 'undefined') {
    // Set the game state
    engine.state({
      step: data.Engine.Step,
      label: data.Engine.Label,
      scene: `show scene ${data.Engine.Scene}`,
    });

    // Retrieve if a song was playing so we can set it to the state
    if (data.Engine.Song !== '' && typeof data.Engine.Song !== 'undefined') {
      engine.state({
        music: [{ statement: data.Engine.Song, paused: false }],
      });
    }

    // Retrieve if a sound was playing so we can set it to the state
    if (data.Engine.Sound !== '' && typeof data.Engine.Sound !== 'undefined') {
      engine.state({
        sound: [{ statement: data.Engine.Sound, paused: false }],
      });
    }

    // Retrieve if particles were shown so we can set it to the state
    if (data.Engine.Particles !== '' && typeof data.Engine.Particles !== 'undefined') {
      engine.state({
        particles: `show particles ${data.Engine.Particles}`,
      });
    }

    // Check if there are images to be shown
    if (data.Show !== '' && typeof data.Show !== 'undefined') {
      const show = data.Show.split(',');

      // For every image saved, add their element to the game
      for (const element of show) {
        if (element.trim() !== '') {
          const div = document.createElement('div');
          div.innerHTML = element.replace('img/', 'assets/');

          if (div.firstChild) {
            const item = $_(div.firstChild as HTMLElement);
            const firstElement = item.get(0);

            if (firstElement) {
              if (element.indexOf('data-character') > -1) {
                (engine.state('characters') as string[]).push(`show character ${item.data('character')} ${item.data('sprite')} ${firstElement.className}`);
              } else if (element.indexOf('data-image') > -1) {
                (engine.state('characters') as string[]).push(`show image ${item.data('image')} ${firstElement.className}`);
              }
            }
          }
        }
      }
    }

    const sceneElements = data.Engine!.SceneElementsHistory.map((elements: string[]) => {
      return elements.map((element: string) => element.replace('img/', 'assets/'));
    });

    // Set all the history variables with the ones from the old
    // format
    engine.history({
      music: data.Engine!.MusicHistory,
      sound: data.Engine!.SoundHistory,
      image: data.Engine!.ImageHistory,
      character: data.Engine!.CharacterHistory.map((character: string) => {
        const div = document.createElement('div');
        div.innerHTML = character.replace('img/', 'assets/');

        if (!div.firstChild) {
          return { statement: '', previous: null };
        }

        const item = $_(div.firstChild as HTMLElement);
        const firstEl = item.get(0);

        if (!firstEl) {
          return { statement: '', previous: null };
        }

        const classes = firstEl.classList;
        classes.remove('animated');
        return {
          statement: `show character ${item.data('character')} ${item.data('sprite')} with ${classes.toString()}`,
          previous: null,
        };
      }).filter((c) => c.statement !== ''),
      scene: data.Engine!.SceneHistory.map((scene: string) => {
        return `show scene ${scene}`;
      }),
      sceneElements: sceneElements,
      sceneState: sceneElements.map((elements: string[]) => {
        if (elements.length > 0) {
          return {
            characters: elements.filter((element: string) => element.indexOf('data-character=') > -1).map((element: string) => {
              const div = document.createElement('div');
              div.innerHTML = element;

              if (!div.firstChild) {
                return '';
              }

              const image = $_(div.firstChild as HTMLElement);
              const firstEl = image.get(0);

              if (!firstEl) {
                return '';
              }

              const classes = firstEl.classList.toString().replace('animated', '').trim();
              return `show character ${image.data('character')} ${image.data('sprite')}${classes.length > 0 ? ` with ${classes}` : ''}`;
            }).filter((c: string) => c !== ''),
            images: elements.filter((element: string) => element.indexOf('data-image=') > -1).map((element: string) => {
              const div = document.createElement('div');
              div.innerHTML = element;

              if (!div.firstChild) {
                return '';
              }

              const image = $_(div.firstChild as HTMLElement);
              const firstEl = image.get(0);

              if (!firstEl) {
                return '';
              }

              const classes = firstEl.classList.toString().replace('animated', '').trim();
              return `show image ${image.data('image')}${classes.length > 0 ? ` with ${classes}` : ''}`;
            }).filter((c: string) => c !== ''),
          };
        }

        return {
          characters: [],
          images: [],
        };
      }),
      particle: data.Engine!.ParticlesHistory.map((particles: string) => {
        return `show particles ${particles}`;
      }),
    });
    engine.storage(data.Storage ?? {});
  } else {
    // If the new format is being used, things are a lot more simple
    const migratedData = migrate((data.game ?? {}) as unknown as Record<string, unknown>) as { state: Record<string, unknown>; history: Record<string, unknown[]>; storage: Record<string, unknown> };

    engine.state(migratedData.state);
    engine.history(migratedData.history);
    engine.storage(migratedData.storage);
  }

  const currentStep = engine.state('step') as number;
  const labelLength = (engine.label() as unknown[]).length;

  if (currentStep > labelLength - 1) {
    let step = currentStep;

    while (step > labelLength - 1) {
      step = step - 1;
    }

    engine.state({ step });
  }

  await engine.onLoad();

  // Finally show the game and start playing
  engine.showScreen('game');
  document.body.style.cursor = 'auto';
  engine.trigger('didLoadGame');
};
