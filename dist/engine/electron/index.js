/**
 * =======================================
 * Monogatari Electron Configuration
 * =======================================
 * */

'use strict';

/* global require */
/* global process */

const { app, ipcMain, shell, BrowserWindow, Menu } = require('electron');
const path = require('path');
const url = require('url');
const { createFileStorage, STORAGE_CHANNELS } = require('../desktop/storage.js');

// Only addresses on the web leave the game, and they open in the player's
// browser.
const isWebAddress = (address) => {
  return typeof address === 'string' && (address.startsWith('http://') || address.startsWith('https://'));
};

/**
 * Keep a global reference of the window object, if you don't, the window will
 * be closed automatically when the JavaScript object is garbage collected.
 *
 * @type {BrowserWindow}
 */
let win;

const createWindow = () => {
  const appRoot = app.getAppPath();

  // Create the browser window.
  win = new BrowserWindow({

    // Title that will be shown in the window (Your game's title)
    title: '',

    // Set the minimal window size
    minWidth: 640,
    minHeight: 360,

    // Set the initial window size
    width: 960,
    height: 540,

    // If resize is disabled, the resolution chooser will show in
    // the settings screen.
    resizable: true,

    // Other settings
    enableLargerThanScreen: false,
    center: true,

    // Full Screen options
    fullscreenable: true,

    // Set an icon for the window
    icon: path.join(appRoot, '/assets/icons/icon_128x128.png'),

    webPreferences: {
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      contextIsolation: true,
      preload: path.join(appRoot, '/engine/electron/preload.js'),
    },
  });

  // and load the index.html of the app.
  win.loadURL(url.format(
    {
      pathname: path.join(appRoot, '/index.html'),
      protocol: 'file:',
      slashes: true,
    },
  ));

  // Emitted when the window is closed.
  win.on('closed', () => {
    // Dereference the window object, usually you would store windows
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    win = null;
  });

  // Disable application menu
  Menu.setApplicationMenu(null);
};

// The game asks its window for its size limits, sets its title and resizes it
// through these channels (see preload.js). They're registered once, for every
// window: each message acts on the window it came from. Registered inside
// createWindow (), a window opened again (macOS opens one when the dock icon is
// clicked) would add a second set.
const senderWindow = (event) => {
  return BrowserWindow.fromWebContents(event.sender);
};

ipcMain.on('window-info-request', (event, args) => {
  const window = senderWindow(event);

  if (window === null) {
    return;
  }

  const { screen } = require('electron');
  const { title, resizable } = args;
  const [minWidth, minHeight] = window.getMinimumSize();
  const { width: maxWidth, height: maxHeight } = screen.getPrimaryDisplay().workAreaSize;

  if (title) {
    window.setTitle(title);
  }

  if (resizable === false) {
    window.resizable = false;
  }

  event.sender.send('window-info-reply', {
    resizable,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
  });
});

ipcMain.on('resize-request', (event, args) => {
  const window = senderWindow(event);

  if (window === null) {
    return;
  }

  const { width, height, fullscreen } = args;
  const fullScreenCapable = !window.isFullScreen() && window.fullScreenable;

  window.resizable = true;

  if (fullscreen && fullScreenCapable) {
    window.setFullScreen(true);
  } else if (fullscreen === false) {
    window.setFullScreen(false);
    window.setSize(width, height, true);
  }

  window.resizable = false;

  event.sender.send('resize-reply', {
    fullscreen: fullscreen && fullScreenCapable,
    width,
    height,
  });
});

ipcMain.on('quit-request', (event) => {
  const window = senderWindow(event);

  if (window !== null) {
    window.destroy();
  }
});

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', createWindow);

// Quit when all windows are closed.
app.on('window-all-closed', () => {
  // On OS X it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (win === null) {
    createWindow();
  }
});

// Whenever a new window tries to get created, we'll check if it was because the
// user clicked on a link with a target="_blank" property. If so, instead of
// creating the new window, we'll open the website on their browsers.
app.on('web-contents-created', (event, contents) => {
  contents.setWindowOpenHandler(({ url: navigationUrl }) => {
    // We'll only open pages with the HTTP(S) protocol on the user's browser.
    if (isWebAddress(navigationUrl)) {
      shell.openExternal(navigationUrl);
    }

    // Never let the app spawn its own extra windows.
    return { action: 'deny' };
  });
});

// A plain link in the game (one without target="_blank") reaches this from
// the preload script, so it opens in the browser instead of replacing the
// game and asking the player whether to quit.
ipcMain.on('open-external', (event, address) => {
  if (isWebAddress(address)) {
    shell.openExternal(address);
  }
});

// The 'FileSystem' storage adapter (the Storage setting in js/options.js)
// keeps the game's data in files inside the app's data folder: on Linux,
// ~/.config/<productName>/Storage/.
const storage = createFileStorage(app.getPath('userData'));

for (const channel of STORAGE_CHANNELS) {
  ipcMain.on(channel, async (event, payload) => {
    const requestId = payload ? payload.requestId : undefined;
    let response;

    try {
      response = { requestId, data: await storage.handle(channel, payload) };
    } catch (error) {
      response = { requestId, error: error && error.message ? error.message : String(error) };
    }

    if (!event.sender.isDestroyed()) {
      event.sender.send('monogatari:storage-response', response);
    }
  });
}

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
