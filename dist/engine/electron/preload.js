/* global require */
const { contextBridge, ipcRenderer } = require('electron');

// The channels the game may use. The storage ones are for the 'FileSystem'
// storage adapter; engine/desktop/storage.js answers them.
const ALLOW = [
  'window-info-request',
  'window-info-reply',
  'resize-request',
  'resize-reply',
  'quit-request',
  'monogatari:storage-get',
  'monogatari:storage-set',
  'monogatari:storage-update',
  'monogatari:storage-remove',
  'monogatari:storage-get-all',
  'monogatari:storage-keys',
  'monogatari:storage-contains',
  'monogatari:storage-clear',
  'monogatari:storage-response',
];

contextBridge.exposeInMainWorld('electron', {
  send: (channel, data) => {
    if (ALLOW.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  on: (channel, callback) => {
    if (ALLOW.includes(channel)) {
      ipcRenderer.on(channel, (event, args) => {
        callback.call(null, args);
      });
    }
  },
});

// A plain link to a website (one without target="_blank") would replace the
// game, and the game would ask the player whether to quit. Open it in the
// player's browser instead, the way target="_blank" links already open. A
// game that handles the click itself (and calls preventDefault) keeps it.
window.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) {
    return;
  }

  const anchor = event.composedPath().find((element) => element instanceof HTMLAnchorElement && element.href);

  if (!anchor || (anchor.target && anchor.target !== '_self')) {
    return;
  }

  if (anchor.protocol === 'http:' || anchor.protocol === 'https:') {
    event.preventDefault();
    ipcRenderer.send('open-external', anchor.href);
  }
});
