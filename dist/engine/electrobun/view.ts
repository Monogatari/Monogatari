/**
 * =======================================
 * Monogatari Electrobun View Script
 * =======================================
 *
 * Runs in the WebView before the game's scripts (it's the window's preload,
 * see index.ts). Exposes window.electrobun with the same { send, on }
 * interface that the Electron preload provides via window.electron, so the
 * engine's DesktopBridge works with both.
 * */

import { Electroview } from 'electrobun/view';

import type { MonogatariRPC } from './index';

// How long a request to the app may take. Electrobun's own default is one
// second, which reading every save of a long game can exceed.
const MAX_REQUEST_TIME = 10000;

const STORAGE_CHANNEL_PREFIX = 'monogatari:storage-';

const LISTENERS = new Map<string, Array<(args: unknown) => void>>();

const rpc = Electroview.defineRPC<MonogatariRPC>({
  maxRequestTime: MAX_REQUEST_TIME,
  handlers: {
    requests: {},
    messages: {},
  },
});

// Connect the page to the app. Without this, no request reaches it.
new Electroview({ rpc });

const emit = (channel: string, args: unknown): void => {
  for (const callback of LISTENERS.get(channel) ?? []) {
    callback(args);
  }
};

(window as any).electrobun = {
  send(channel: string, data?: unknown) {
    if (channel === 'quit-request') {
      rpc.send['quit-request']();
    } else if (channel === 'window-info-request') {
      rpc.request['window-info-request'](data as any).then((response) => {
        emit('window-info-reply', response);
      });
    } else if (channel === 'resize-request') {
      rpc.request['resize-request'](data as any).then((response) => {
        emit('resize-reply', response);
      });
    } else if (channel.startsWith(STORAGE_CHANNEL_PREFIX)) {
      const payload = (data ?? {}) as Record<string, unknown>;
      const { requestId } = payload;

      rpc.request['storage-request']({ channel, payload }).then((response) => {
        emit('monogatari:storage-response', { requestId, ...response });
      }).catch((error: unknown) => {
        emit('monogatari:storage-response', { requestId, error: error instanceof Error ? error.message : String(error) });
      });
    }
  },

  on(channel: string, callback: (args: unknown) => void) {
    const callbacks = LISTENERS.get(channel) ?? [];

    callbacks.push(callback);
    LISTENERS.set(channel, callbacks);
  },
};

// A plain link to a website (one without target="_blank") would replace the
// game. Open it, and every target="_blank" link and window.open() of a
// website, in the player's browser instead.
const isWebAddress = (address: string): boolean => {
  return address.startsWith('http://') || address.startsWith('https://');
};

window.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) {
    return;
  }

  const anchor = event.composedPath().find((element) => element instanceof HTMLAnchorElement && element.href) as HTMLAnchorElement | undefined;

  if (anchor && isWebAddress(anchor.href)) {
    event.preventDefault();
    rpc.send['open-external']({ url: anchor.href });
  }
});

const openWindow = window.open.bind(window);

window.open = (url?: string | URL, target?: string, features?: string) => {
  const address = url === undefined ? '' : new URL(String(url), window.location.href).href;

  if (isWebAddress(address)) {
    rpc.send['open-external']({ url: address });

    return null;
  }

  return openWindow(url, target, features);
};
