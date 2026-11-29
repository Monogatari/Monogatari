/**
 * =======================================
 * Monogatari Electrobun Configuration
 * =======================================
 *
 * Main process — runs in Bun via Electrobun.
 * */

import { readFileSync } from 'fs';
import { join } from 'path';

import {
  BrowserView,
  BrowserWindow,
  PATHS,
  type RPCSchema,
  Screen,
  Utils,
} from 'electrobun/bun';

import { createFileStorage } from '../desktop/storage.js';

// The window can't get smaller than this.
const MIN_WIDTH = 640;
const MIN_HEIGHT = 360;

// The largest window size when the screen's size isn't known.
const FALLBACK_MAX_WIDTH = 3840;
const FALLBACK_MAX_HEIGHT = 2160;

// engine/electrobun/view.ts, which Electrobun builds into the app's views.
// It runs in the window before the game's scripts and gives the game
// window.electrobun, to talk to this window. Wrapped in a function, so its
// names never meet the game's.
const VIEW_SCRIPT = `(() => {\n${readFileSync(join(PATHS.VIEWS_FOLDER, 'mainview', 'view.js'), 'utf8')}\n})();`;

// The 'FileSystem' storage adapter (the Storage setting in js/options.js)
// keeps the game's data in files inside the app's data folder: on Linux,
// ~/.local/share/<identifier>/<channel>/Storage/.
const storage = createFileStorage(Utils.paths.userData);

// Only addresses on the web leave the game, and they open in the player's
// browser.
const isWebAddress = (address: unknown): address is string => {
  return typeof address === 'string' && (address.startsWith('http://') || address.startsWith('https://'));
};

export type MonogatariRPC = {
  bun: RPCSchema<{
    requests: {
      'window-info-request': {
        params: {
          title?: string;
          resizable?: boolean;
        };
        response: {
          resizable: boolean;
          minWidth: number;
          minHeight: number;
          maxWidth: number;
          maxHeight: number;
        };
      };
      'resize-request': {
        params: {
          width?: number;
          height?: number;
          fullscreen?: boolean;
        };
        response: {
          fullscreen: boolean;
          width?: number;
          height?: number;
        };
      };
      'storage-request': {
        params: {
          channel: string;
          payload: Record<string, unknown>;
        };
        response: {
          data?: unknown;
          error?: string;
        };
      };
    };
    messages: {
      'quit-request': void;
      'open-external': {
        url: string;
      };
    };
  }>;
  webview: RPCSchema<{
    requests: {};
    messages: {};
  }>;
};

const monogatariRPC = BrowserView.defineRPC<MonogatariRPC>({
  handlers: {
    requests: {
      'window-info-request': async ({ title, resizable }) => {
        if (title) {
          win.setTitle(title);
        }

        // The resolution list only offers sizes that fit the screen.
        const { workArea } = Screen.getPrimaryDisplay();
        const maxWidth = workArea.width > 0 ? workArea.width : FALLBACK_MAX_WIDTH;
        const maxHeight = workArea.height > 0 ? workArea.height : FALLBACK_MAX_HEIGHT;

        return {
          resizable: resizable !== false,
          minWidth: MIN_WIDTH,
          minHeight: MIN_HEIGHT,
          maxWidth,
          maxHeight,
        };
      },

      'resize-request': async ({ width, height, fullscreen }) => {
        if (fullscreen) {
          win.setFullScreen(true);
        } else if (width && height) {
          win.setFullScreen(false);
          win.setSize(width, height);
        }

        return {
          fullscreen: fullscreen ?? false,
          width,
          height,
        };
      },

      'storage-request': async ({ channel, payload }) => {
        try {
          return { data: await storage.handle(channel, payload) };
        } catch (error) {
          return { error: error instanceof Error ? error.message : String(error) };
        }
      },
    },

    messages: {
      'quit-request': () => {
        win.close();
      },

      'open-external': ({ url }) => {
        if (isWebAddress(url)) {
          Utils.openExternal(url);
        }
      },
    },
  },
});

const win = new BrowserWindow({
  title: '',
  url: 'views://mainview/index.html',
  preload: VIEW_SCRIPT,
  frame: {
    width: 960,
    height: 540,
    x: 0,
    y: 0,
  },
  rpc: monogatariRPC,
});

win.on('close', () => {
  Utils.quit();
});
