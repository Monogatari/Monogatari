import { Space, SpaceAdapter } from '@aegis-framework/artemis';

import type { DesktopBridge } from './DesktopBridge';
import { FancyError } from './FancyError';
import type { StorageInterface } from './types/Monogatari';

// How long a storage request waits for the desktop app's answer. A desktop
// host that doesn't handle storage requests never answers, and the game must
// not wait for it forever.
const REQUEST_TIMEOUT_MILLISECONDS = 5000;

// The entry that remembers which version of the game wrote the data, so
// upgrade() knows which of its callbacks to run. keys(), getAll() and each()
// never list it.
const VERSION_KEY = '__monogatari_storage_version__';

let requestIdCounter = 0;

// We use requests IDs to track the requests and responses between the main process
// and the renderer process. This is a simple way to ensure that the requests and
// responses are matched correctly.
const nextRequestId = (): string => `fss_${++requestIdCounter}_${Date.now()}`;

/**
 * Turn a version such as '1.2.3' into a number that sorts like the version.
 */
const versionNumber = (version: unknown): number => {
  const parts = String(version ?? '').split('.');
  let total = 0;

  for (let index = 0; index < 3; index++) {
    total = total * 100000 + (parseInt(parts[index], 10) || 0);
  }

  return total;
};

export class FileSystemStorage implements StorageInterface {
  private bridge: DesktopBridge;
  private _config: Record<string, unknown> = {};

  private _callbacks = {
    create: [] as Array<(key: string, value: unknown) => void>,
    update: [] as Array<(key: string, value: unknown) => void>,
    delete: [] as Array<(key: string, value: unknown) => void>,
  };

  private _transformations: Record<string, { id: string; get?: ((key: string, value: unknown) => unknown) | null; set?: ((key: string, value: unknown) => unknown) | null }> = {};

  private _pendingRequests = new Map<string, { resolve: (data: unknown) => void; reject: (error: Error) => void }>();

  private _upgradeCallbacks: Array<{ oldVersion: string; newVersion: string; callback: (...args: unknown[]) => Promise<void> }> = [];

  private _openPromise: Promise<this> | null = null;

  private _upgrading = false;

  /**
   * The browser storage the game falls back to when the desktop app doesn't
   * answer, so the game stays playable and keeps saving.
   */
  private _fallback: StorageInterface | null = null;

  constructor(bridge: DesktopBridge) {
    this.bridge = bridge;

    this.bridge.on('monogatari:storage-response', (raw: unknown) => {
      const response = raw as { requestId: string; data?: unknown; error?: string };
      const pending = this._pendingRequests.get(response.requestId);

      if (pending) {
        this._pendingRequests.delete(response.requestId);

        if (response.error) {
          pending.reject(new Error(response.error));
        } else {
          pending.resolve(response.data);
        }
      }
    });
  }

  private sendRequest(channel: string, payload: Record<string, unknown>): Promise<unknown> {
    if (this._fallback !== null) {
      return this.sendToFallback(channel, payload);
    }

    const requestId = nextRequestId();

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this._pendingRequests.delete(requestId);
        this.sendToFallback(channel, payload).then(resolve, reject);
      }, REQUEST_TIMEOUT_MILLISECONDS);

      this._pendingRequests.set(requestId, {
        resolve: (data: unknown) => {
          clearTimeout(timeout);
          resolve(data);
        },
        reject: (error: Error) => {
          clearTimeout(timeout);
          reject(error);
        },
      });

      // The name and store tell the desktop app which game's data this is.
      this.bridge.send(channel, {
        ...payload,
        name: this._config.name,
        store: this._config.store,
        requestId,
      });
    });
  }

  /**
   * Run a request on the browser storage instead of the desktop app. The first
   * time, this explains why in an error dialog and in the console.
   */
  private sendToFallback(channel: string, payload: Record<string, unknown>): Promise<unknown> {
    if (this._fallback === null) {
      console.warn(`The desktop app didn't answer the storage request "${channel}" in ${REQUEST_TIMEOUT_MILLISECONDS / 1000} seconds. The game keeps its data in IndexedDB instead.`);

      FancyError.show('engine:storage:filesystem_no_answer', {
        channel,
        seconds: REQUEST_TIMEOUT_MILLISECONDS / 1000,
      });

      this._fallback = new Space(SpaceAdapter.IndexedDB, {
        name: this._config.name,
        version: this._config.version,
        store: this._config.store,
        props: { keyPath: 'id' },
      } as ConstructorParameters<typeof Space>[1]) as unknown as StorageInterface;
    }

    const fallback = this._fallback;
    const key = payload.key as string;

    switch (channel) {
      case 'monogatari:storage-get':
        return fallback.get(key);

      case 'monogatari:storage-set':
        return fallback.set(key, payload.value);

      case 'monogatari:storage-update':
        return fallback.update(key, payload.value);

      case 'monogatari:storage-remove':
        return fallback.remove(key);

      case 'monogatari:storage-get-all':
        return fallback.getAll();

      case 'monogatari:storage-keys':
        return fallback.keys();

      case 'monogatari:storage-contains':
        return fallback.contains(key);

      case 'monogatari:storage-clear':
        return fallback.clear();

      default:
        return Promise.reject(new Error(`Unknown storage request "${channel}"`));
    }
  }

  private applyGetTransformations(key: string, value: unknown): unknown {
    let result = value;

    for (const transformation of Object.values(this._transformations)) {
      if (transformation.get) {
        result = transformation.get(key, result);
      }
    }

    return result;
  }

  private applySetTransformations(key: string, value: unknown): unknown {
    let result = value;

    for (const transformation of Object.values(this._transformations)) {
      if (transformation.set) {
        result = transformation.set(key, result);
      }
    }

    return result;
  }

  async get(key: string): Promise<unknown> {
    await this.open();

    const raw = await this.sendRequest('monogatari:storage-get', { key });

    return this.applyGetTransformations(key, raw);
  }

  async set(key: string, value: unknown): Promise<unknown> {
    await this.open();

    const transformed = this.applySetTransformations(key, value);
    await this.sendRequest('monogatari:storage-set', { key, value: transformed });
    const result = { key, value: transformed };

    for (const callback of this._callbacks.create) {
      callback(key, transformed);
    }

    return result;
  }

  async update(key: string, value: unknown): Promise<unknown> {
    await this.open();

    const transformed = this.applySetTransformations(key, value);
    await this.sendRequest('monogatari:storage-update', { key, value: transformed });
    const result = { key, value: transformed };

    for (const callback of this._callbacks.update) {
      callback(key, transformed);
    }

    return result;
  }

  async remove(key: string): Promise<void> {
    await this.open();
    await this.sendRequest('monogatari:storage-remove', { key });

    for (const cb of this._callbacks.delete) {
      cb(key, undefined);
    }
  }

  async getAll(): Promise<Record<string, unknown>> {
    await this.open();

    const raw = await this.sendRequest('monogatari:storage-get-all', {}) as Record<string, unknown>;
    const result: Record<string, unknown> = {};

    for (const [k, v] of Object.entries(raw)) {
      if (k === VERSION_KEY) {
        continue;
      }

      result[k] = this.applyGetTransformations(k, v);
    }

    return result;
  }

  async each(callback: (key: string, value: unknown) => unknown): Promise<unknown[]> {
    const all = await this.getAll();
    const results: unknown[] = [];

    for (const [key, value] of Object.entries(all)) {
      results.push(await callback(key, value));
    }

    return results;
  }

  async clear(): Promise<void> {
    await this.open();
    await this.sendRequest('monogatari:storage-clear', {});
  }

  async key(index: number, _full?: boolean): Promise<string> {
    const allKeys = await this.keys(_full);
    return allKeys[index] ?? '';
  }

  async keys(_full?: boolean): Promise<string[]> {
    await this.open();

    const keys = await this.sendRequest('monogatari:storage-keys', {}) as string[];

    return keys.filter((key) => key !== VERSION_KEY);
  }

  async contains(key: string): Promise<void> {
    await this.open();

    // Resolves if key exists, rejects if not (matches Space convention)
    await this.sendRequest('monogatari:storage-contains', { key });
  }

  /**
   * Open the storage: the first time, run the upgrade() callbacks that take
   * the data from the version that wrote it to the game's Version. Every
   * other method opens the storage before it runs.
   */
  async open(): Promise<this> {
    // The upgrade callbacks read and write the storage while it opens.
    if (this._upgrading) {
      return this;
    }

    if (this._openPromise === null) {
      this._openPromise = this.runUpgrades().then(() => this);
    }

    return this._openPromise;
  }

  private async runUpgrades(): Promise<void> {
    const currentVersion = String(this._config.version ?? '');
    let storedVersion: string | null = null;

    try {
      const entry = await this.sendRequest('monogatari:storage-get', { key: VERSION_KEY }) as { version?: unknown } | null;

      if (entry && typeof entry.version === 'string') {
        storedVersion = entry.version;
      }
    } catch {
      storedVersion = null;
    }

    if (storedVersion !== null && versionNumber(storedVersion) >= versionNumber(currentVersion)) {
      return;
    }

    // Without a version entry the data is new: there's nothing to upgrade
    // from, and the entry is written below.
    if (storedVersion !== null) {
      const from = versionNumber(storedVersion);
      const to = versionNumber(currentVersion);

      const pending = this._upgradeCallbacks.filter((upgrade) => {
        const oldVersion = versionNumber(upgrade.oldVersion);
        const newVersion = versionNumber(upgrade.newVersion);

        return oldVersion >= from && newVersion <= to && oldVersion < newVersion;
      }).sort((first, second) => versionNumber(first.oldVersion) - versionNumber(second.oldVersion));

      this._upgrading = true;

      try {
        for (const upgrade of pending) {
          await upgrade.callback();
        }
      } catch (error) {
        // Keep the old version entry, so the next launch tries again.
        console.error('An upgrade of the saved data failed. The game will try it again the next time it starts.', error);

        return;
      } finally {
        this._upgrading = false;
      }
    }

    await this.sendRequest('monogatari:storage-set', { key: VERSION_KEY, value: { version: currentVersion } });
  }

  configuration(object?: Record<string, unknown> | null): Record<string, unknown> | undefined {
    if (object) {
      Object.assign(this._config, object);
      return this._config;
    }

    if (object === null) {
      return undefined;
    }

    return this._config;
  }

  async rename(_name: string): Promise<void> {
    // Not applicable for filesystem storage
  }

  async upgrade(oldVersion: string, newVersion: string, callback: (...args: unknown[]) => Promise<void>): Promise<this> {
    this._upgradeCallbacks.push({ oldVersion, newVersion, callback });
    return this;
  }

  onCreate(callback: (key: string, value: unknown) => void): void {
    this._callbacks.create.push(callback);
  }

  onUpdate(callback: (key: string, value: unknown) => void): void {
    this._callbacks.update.push(callback);
  }

  onDelete(callback: (key: string, value: unknown) => void): void {
    this._callbacks.delete.push(callback);
  }

  addTransformation(transformation: { id: string; get?: ((key: string, value: unknown) => unknown) | null; set?: ((key: string, value: unknown) => unknown) | null }): void {
    this._transformations[transformation.id] = transformation;
  }

  removeTransformation(id: string): void {
    delete this._transformations[id];
  }
}
