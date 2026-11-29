// The 'FileSystem' storage adapter, with a stand-in for a desktop app's
// bridge (window.electron). The real hosts answer these requests with
// dist/engine/desktop/storage.js.

const VERSION_KEY = '__monogatari_storage_version__';

// A bridge that keeps the data in memory and answers every request, the way
// the starter game's desktop hosts do.
const answeringBridge = (entries = {}) => {
  const listeners = [];

  const bridge = {
    entries,
    requests: [],
    send(channel, payload) {
      bridge.requests.push({ channel, payload });

      const { key, value, requestId } = payload;
      let response;

      switch (channel) {
        case 'monogatari:storage-get':
          response = key in bridge.entries ? { data: bridge.entries[key] } : { error: `Key "${key}" not found` };
          break;

        case 'monogatari:storage-set':
        case 'monogatari:storage-update':
          bridge.entries[key] = value;
          response = { data: value };
          break;

        case 'monogatari:storage-remove':
          delete bridge.entries[key];
          response = {};
          break;

        case 'monogatari:storage-get-all':
          response = { data: { ...bridge.entries } };
          break;

        case 'monogatari:storage-keys':
          response = { data: Object.keys(bridge.entries) };
          break;

        default:
          response = { error: `Unknown storage request "${channel}"` };
      }

      setTimeout(() => {
        for (const callback of listeners) {
          callback({ requestId, ...response });
        }
      }, 0);
    },
    on(channel, callback) {
      if (channel === 'monogatari:storage-response') {
        listeners.push(callback);
      }
    },
  };

  return bridge;
};

// A bridge that never answers, like the desktop hosts from before 2.9.0.
const silentBridge = () => {
  const bridge = {
    requests: [],
    send(channel, payload) {
      bridge.requests.push({ channel, payload });
    },
    on() {},
  };

  return bridge;
};

const useFileSystem = (monogatari, window, bridge) => {
  window.electron = bridge;
  monogatari.settings({
    'Storage': {
      'Adapter': 'FileSystem',
      'Store': 'GameData',
      'Endpoint': '',
    },
  });
  monogatari.setupStorage();
};

context('FileSystem Storage', () => {
  beforeEach(() => {
    cy.open();
  });

  it('Keeps the data in the desktop app and never lists its version entry', function() {
    cy.window().then({ timeout: 15000 }, (window) => {
      const bridge = answeringBridge();

      useFileSystem(this.monogatari, window, bridge);

      return this.monogatari.Storage.set('Save_1', { name: 'After school' })
        .then(() => this.monogatari.Storage.get('Save_1'))
        .then((value) => {
          expect(value).to.deep.equal({ name: 'After school' });

          return this.monogatari.Storage.keys();
        })
        .then((keys) => {
          expect(keys).to.deep.equal(['Save_1']);
          expect(bridge.entries[VERSION_KEY]).to.deep.equal({ version: '0.1.0' });

          return this.monogatari.Storage.getAll();
        })
        .then((all) => {
          expect(Object.keys(all)).to.deep.equal(['Save_1']);

          // Every request tells the app which game's data it is.
          const set = bridge.requests.find(({ channel, payload }) => channel === 'monogatari:storage-set' && payload.key === 'Save_1');

          expect(set.payload.name).to.equal('my-visual-novel');
          expect(set.payload.store).to.equal('GameData');
        });
    });
  });

  it('Runs the upgrades from the version that wrote the data, once', function() {
    cy.window().then({ timeout: 15000 }, (window) => {
      const bridge = answeringBridge({
        [VERSION_KEY]: { version: '0.1.0' },
        'Settings': { TextSpeed: 20 },
      });

      let runs = 0;

      this.monogatari.upgrade('0.1.0', '0.2.0', {
        storage: (data) => {
          runs++;

          return { Upgraded: { keys: Object.keys(data) } };
        },
      });
      this.monogatari.settings({ 'Version': '0.2.0' });
      useFileSystem(this.monogatari, window, bridge);

      return this.monogatari.Storage.keys()
        .then(() => this.monogatari.Storage.keys())
        .then((keys) => {
          expect(runs).to.equal(1);
          expect(keys).to.have.members(['Settings', 'Upgraded']);
          expect(bridge.entries.Upgraded).to.deep.equal({ keys: ['Settings'] });
          expect(bridge.entries[VERSION_KEY]).to.deep.equal({ version: '0.2.0' });
        });
    });
  });

  it('Uses IndexedDB and says why when the desktop app never answers', function() {
    cy.window().then({ timeout: 15000 }, (window) => {
      useFileSystem(this.monogatari, window, silentBridge());

      // The game waits 5 seconds for the first answer. The value comes from
      // the game's own realm, as IndexedDB requires.
      return this.monogatari.Storage.set('Probe', window.JSON.parse('{ "ok": true }'))
        .then(() => this.monogatari.Storage.get('Probe'));
    }).then((value) => {
      expect(value.ok).to.equal(true);
    });

    cy.get('[data-error]').should('be.visible').and('contain', 'The desktop app did not answer a storage request');
  });
});
