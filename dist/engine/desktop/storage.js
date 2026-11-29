/**
 * =======================================
 * Monogatari Desktop Storage
 * =======================================
 *
 * Keeps the game's data in files on the player's computer, for the
 * 'FileSystem' storage adapter. Both desktop hosts use it: the Electron one
 * in engine/electron/index.js and the Electrobun one in
 * engine/electrobun/index.ts.
 *
 * Every entry is one JSON file, named after its key, in a folder for the
 * game's storage: <user data folder>/Storage/<name>/<store>/. A save named
 * Save_1795891887668 is the file Save_1795891887668.json.
 * */

'use strict';

/* global require, module */

const fs = require('fs/promises');
const path = require('path');

const FILE_EXTENSION = '.json';
const TEMPORARY_EXTENSION = '.tmp';

// Names Windows doesn't allow for a file, whatever their extension.
const RESERVED_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

const STORAGE_CHANNELS = [
  'monogatari:storage-get',
  'monogatari:storage-set',
  'monogatari:storage-update',
  'monogatari:storage-remove',
  'monogatari:storage-get-all',
  'monogatari:storage-keys',
  'monogatari:storage-contains',
  'monogatari:storage-clear',
];

/**
 * Turn a key or a folder name into a file name every system accepts. The
 * result can be turned back into the key with decodeURIComponent.
 *
 * @param {string} name
 * @returns {string}
 */
const encodeName = (name) => {
  let encoded = encodeURIComponent(String(name)).replace(/[*.]/g, (character) => {
    return `%${character.charCodeAt(0).toString(16).toUpperCase()}`;
  });

  if (RESERVED_NAMES.test(encoded)) {
    encoded = `%${encoded.charCodeAt(0).toString(16).toUpperCase()}${encoded.slice(1)}`;
  }

  return encoded;
};

const isPlainObject = (value) => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isMissing = (error) => {
  return error && error.code === 'ENOENT';
};

/**
 * Create the storage for a desktop host.
 *
 * @param {string} baseDirectory - The app's own data folder.
 * @returns {{ handle: (channel: string, payload: object) => Promise<unknown> }}
 */
const createFileStorage = (baseDirectory) => {
  // Operations run one after another, so an update never reads a file
  // another operation is still writing.
  let queue = Promise.resolve();

  const directoryFor = (payload) => {
    const name = payload && typeof payload.name === 'string' && payload.name !== '' ? payload.name : 'game';
    const store = payload && typeof payload.store === 'string' && payload.store !== '' ? payload.store : 'GameData';

    return path.join(baseDirectory, 'Storage', encodeName(name), encodeName(store));
  };

  const fileFor = (directory, key) => {
    return path.join(directory, `${encodeName(key)}${FILE_EXTENSION}`);
  };

  const read = async (directory, key) => {
    let text;

    try {
      text = await fs.readFile(fileFor(directory, key), 'utf8');
    } catch (error) {
      if (isMissing(error)) {
        throw new Error(`Key "${key}" not found`);
      }

      throw error;
    }

    return JSON.parse(text);
  };

  const write = async (directory, key, value) => {
    const file = fileFor(directory, key);
    const temporaryFile = `${file}${TEMPORARY_EXTENSION}`;

    await fs.mkdir(directory, { recursive: true });

    // Write a copy first and move it into place, so a crash halfway through
    // never leaves a broken save behind.
    await fs.writeFile(temporaryFile, JSON.stringify(value), 'utf8');
    await fs.rename(temporaryFile, file);

    return value;
  };

  const keys = async (directory) => {
    let files;

    try {
      files = await fs.readdir(directory);
    } catch (error) {
      if (isMissing(error)) {
        return [];
      }

      throw error;
    }

    return files.filter((file) => file.endsWith(FILE_EXTENSION)).map((file) => {
      return decodeURIComponent(file.slice(0, -FILE_EXTENSION.length));
    });
  };

  const operations = {
    'monogatari:storage-get': (directory, { key }) => read(directory, key),

    'monogatari:storage-set': (directory, { key, value }) => write(directory, key, value),

    'monogatari:storage-update': async (directory, { key, value }) => {
      let current;

      try {
        current = await read(directory, key);
      } catch {
        return write(directory, key, value);
      }

      if (isPlainObject(current) && isPlainObject(value)) {
        return write(directory, key, { ...current, ...value });
      }

      return write(directory, key, value);
    },

    'monogatari:storage-remove': async (directory, { key }) => {
      try {
        await fs.unlink(fileFor(directory, key));
      } catch (error) {
        if (!isMissing(error)) {
          throw error;
        }
      }
    },

    'monogatari:storage-get-all': async (directory) => {
      const result = {};

      for (const key of await keys(directory)) {
        result[key] = await read(directory, key);
      }

      return result;
    },

    'monogatari:storage-keys': (directory) => keys(directory),

    'monogatari:storage-contains': async (directory, { key }) => {
      await fs.access(fileFor(directory, key)).catch(() => {
        throw new Error(`Key "${key}" not found`);
      });
    },

    'monogatari:storage-clear': async (directory) => {
      await fs.rm(directory, { recursive: true, force: true });
    },
  };

  const handle = (channel, payload) => {
    const operation = operations[channel];

    if (typeof operation !== 'function') {
      return Promise.reject(new Error(`Unknown storage request "${channel}"`));
    }

    const run = queue.then(() => operation(directoryFor(payload), payload || {}));

    // A failed operation doesn't stop the ones after it.
    queue = run.catch(() => {});

    return run;
  };

  return { handle };
};

module.exports = { createFileStorage, STORAGE_CHANNELS };
