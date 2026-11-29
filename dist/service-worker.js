'use strict';

// The name of your game, no spaces or special characters.
const NAME = 'Monogatari';

// The cache version. You don't need to change it when you edit or replace a
// file: players get the new one on their next visit. Changing it makes every
// player download the whole game again.
const VERSION = '0.1.1';

// The folder your game's pictures, music and videos are in: the `root` of
// `AssetsPath` in js/options.js.
const ASSETS = 'assets';

// Files kept on install so the game can start offline. Their paths are
// relative to this file, so the game works from a sub-folder of a site
// (https://example.com/my-game/) as well as from its top. Everything else,
// such as what's in the assets folder, is kept the first time the game uses it.
const FILES = [

  './',

  // General Files
  'manifest.json',

  // Engine Files
  'engine/core/monogatari.css',
  'engine/core/monogatari.js',

  // HTML Files
  'index.html',

  // Style Sheets
  'style/main.css',

  // JavaScript Files
  'js/options.js',
  'js/storage.js',
  'js/script.js',
  'js/main.js',

  // App Images
  'favicon.ico',
  'assets/icons/icon_48x48.png',
  'assets/icons/icon_60x60.png',
  'assets/icons/icon_70x70.png',
  'assets/icons/icon_76x76.png',
  'assets/icons/icon_96x96.png',
  'assets/icons/icon_120x120.png',
  'assets/icons/icon_128x128.png',
  'assets/icons/icon_150x150.png',
  'assets/icons/icon_152x152.png',
  'assets/icons/icon_167x167.png',
  'assets/icons/icon_180x180.png',
  'assets/icons/icon_192x192.png',
  'assets/icons/icon_310x150.png',
  'assets/icons/icon_310x310.png',
  'assets/icons/icon_512x512.png',
];

// Monogatari 2.8 and earlier kept every game with the same name on a site in
// one cache, named like 'Monogatari-v0.1.1'.
const LEGACY_CACHE_PREFIX = `${NAME}-v`;

// Asset files already checked with the server since the game was last
// loaded.
const CHECKED_ASSETS = new Set();

// Nothing below needs changing for your game.

// The folder this worker serves: the game's own folder on the site.
const SCOPE = self.registration.scope;

// Each game on a site gets its own cache, named after its folder, so two
// games on one site (two folders of an itch.io or GitHub Pages site, say)
// never delete or read each other's files.
const CACHE_PREFIX = `${NAME} ${SCOPE} `;
const CACHE_NAME = `${CACHE_PREFIX}v${VERSION}`;

const ASSETS_URL = new URL(`${ASSETS}/`, SCOPE).href;

// Offline fallback, only ever returned for navigations that can't be served
// from network or cache: the player is offline, or the host can't be reached.
const offlinePage = () => {
  return new Response(`
    <!DOCTYPE html><html lang=en><title>No connection</title><meta charset=UTF-8><meta content="width=device-width,initial-scale=1"name=viewport><style>body,html{width:100%;height:100%}body{text-align:center;color:#545454;margin:0;display:flex;justify-content:center;align-items:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen,Ubuntu,Cantarell,"Open Sans","Fira Sans","Droid Sans","Helvetica Neue",sans-serif}h1,h2{font-weight:lighter}h1{font-size:4em}h2{font-size:2em}</style><div><h1>No connection</h1><h2>This page couldn't load without a connection. Check your connection and reload the page.</h2></div>
  `, {
    status: 503,
    statusText: 'Service Unavailable',
    headers: new Headers({
      'Content-Type': 'text/html',
    }),
  });
};

// Only store our own successful, non-opaque responses. This keeps 404/500
// pages, partial responses and cross-origin responses out of the cache.
const isCacheable = (response) => {
  return !!response && response.status === 200 && response.type === 'basic';
};

// Keeps a copy of a response. The copy is taken at once, so the page can read
// the response while the copy is written; pass the promise to waitUntil() so
// the worker stays awake until it's written.
const putInCache = async (url, response) => {
  if (!isCacheable(response)) {
    return;
  }

  const copy = response.clone();
  const cache = await caches.open(CACHE_NAME);

  await cache.put(url, copy);
};

// The copy of a response the page gets. It tells the page's own caches to ask
// again next time, which comes back to this worker: the browser could
// otherwise reuse a file it loaded a moment ago, and an edited or replaced
// file wouldn't show until much later.
const forPage = (response) => {
  if (response.type !== 'basic') {
    return response;
  }

  const headers = new Headers(response.headers);

  headers.set('Cache-Control', 'no-cache');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

const findInCache = async (request) => {
  const cache = await caches.open(CACHE_NAME);

  return cache.match(request);
};

// Network first, for the page and the game's code (JavaScript, CSS, JSON...):
// the server is asked whether its copy changed, so an edited file shows on the
// next load, and the page and its scripts always come from the same upload.
// Offline, the kept copy answers.
const networkFirst = async (event) => {
  const { request } = event;

  try {
    // A navigation can't be copied with new options; the browser already
    // checks the page with the server when the player reloads it.
    if (request.mode === 'navigate') {
      const response = await fetch(request);

      event.waitUntil(putInCache(request.url, response));

      return response;
    }

    const response = await fetch(new Request(request, { cache: 'no-cache' }));

    event.waitUntil(putInCache(request.url, response));

    return forPage(response);
  } catch (error) {
    const cached = await findInCache(request);

    if (cached) {
      return request.mode === 'navigate' ? cached : forPage(cached);
    }

    if (request.mode === 'navigate') {
      return offlinePage();
    }

    throw error;
  }
};

// Asks the server, once per file each time the game is loaded, whether an
// asset changed since it was kept, and keeps the new file if it did. The
// question is a conditional request: a file that didn't change costs a short
// "304 Not Modified" answer, not a new download. A server that sends neither
// an ETag nor a Last-Modified header can't be asked this way, so its files
// stay as they were kept until `version` changes.
const refreshAsset = async (url, cached) => {
  if (CHECKED_ASSETS.has(url)) {
    return;
  }

  CHECKED_ASSETS.add(url);

  const headers = {};
  const etag = cached.headers.get('ETag');
  const lastModified = cached.headers.get('Last-Modified');

  if (etag) {
    headers['If-None-Match'] = etag;
  }

  if (lastModified) {
    headers['If-Modified-Since'] = lastModified;
  }

  if (!etag && !lastModified) {
    return;
  }

  try {
    const response = await fetch(url, { headers, cache: 'no-store' });

    if (response.status === 200) {
      await putInCache(url, response);
    }
  } catch {
    // Offline: keep the copy we have.
  }
};

// Cache first, for the assets: a kept picture, song or video answers at once,
// with no wait for the network, and the server is asked in the background
// whether it changed, so a file replaced under the same name reaches players
// on their next visit.
const cacheFirst = async (event) => {
  const { request } = event;
  const cached = await findInCache(request);

  if (cached) {
    event.waitUntil(refreshAsset(request.url, cached));

    return forPage(cached);
  }

  const response = await fetch(request);

  // A partial answer (a video asking for part of its file) isn't kept: the
  // whole file is kept when the game preloads it.
  event.waitUntil(putInCache(request.url, response));
  CHECKED_ASSETS.add(request.url);

  return forPage(response);
};

// Keeps every file in the list, one by one: a file that's missing on the host
// is skipped and named in the console, instead of stopping offline play for
// the whole game.
const keepFiles = async () => {
  const cache = await caches.open(CACHE_NAME);

  const results = await Promise.allSettled(FILES.map((file) => {
    return cache.add(new Request(file, { cache: 'no-cache' }));
  }));

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.warn(`The service worker couldn't keep ${FILES[index]} for offline play: ${result.reason}`);
    }
  });
};

// Deletes this game's caches from other versions, and this game's files from
// the shared cache Monogatari 2.8 and earlier used. Other games' files stay.
const deleteOldCaches = async () => {
  const keys = await caches.keys();

  await Promise.all(keys.map(async (key) => {
    if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) {
      await caches.delete(key);

      return;
    }

    if (key.startsWith(LEGACY_CACHE_PREFIX)) {
      const cache = await caches.open(key);
      const requests = await cache.keys();
      const ours = requests.filter((request) => request.url.startsWith(SCOPE));

      await Promise.all(ours.map((request) => cache.delete(request)));

      if (ours.length === requests.length) {
        await caches.delete(key);
      }
    }
  }));
};

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(keepFiles());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  // Navigations / documents: network-first so fresh markup and CSP reach
  // players immediately, with a cache (then offline page) fallback. A new
  // load of the game checks its assets with the server again.
  if (request.mode === 'navigate') {
    CHECKED_ASSETS.clear();
    event.respondWith(networkFirst(event));
    return;
  }

  // Files from other sites (a font service, assets on another host) are left
  // to the browser: they can't be kept for offline play anyway. So is a
  // stream of server events, which never ends and can't be kept.
  if (new URL(request.url).origin !== self.location.origin) {
    return;
  }

  if ((request.headers.get('Accept') || '').includes('text/event-stream')) {
    return;
  }

  if (request.url.startsWith(ASSETS_URL)) {
    event.respondWith(cacheFirst(event));
    return;
  }

  event.respondWith(networkFirst(event));
});

// Message handlers for communication with main thread
// Message format: { type: string, data: object }
// Response format varies by type
self.addEventListener('message', async (event) => {
  const { type, data } = event.data || {};

  const respond = (response, transfer) => {
    event.ports[0]?.postMessage(response, transfer);
  };

  switch (type) {
    // Cache multiple assets on demand
    // data: { urls: string[] }
    // response: { success: boolean, cached?: number, total?: number, error?: string }
    case 'CACHE_ASSETS': {
      const { urls } = data || {};

      if (!Array.isArray(urls)) {
        respond({ success: false, error: 'urls must be an array' });
        return;
      }

      try {
        const cache = await caches.open(CACHE_NAME);

        const results = await Promise.allSettled(
          urls.map((assetUrl) => cache.add(assetUrl)),
        );

        const successCount = results.filter((result) => result.status === 'fulfilled').length;

        respond({ success: true, cached: successCount, total: urls.length });
      } catch (error) {
        respond({ success: false, error: error.message });
      }

      break;
    }

    // Check if a single asset is in cache
    // data: { url: string }
    // response: { cached: boolean, error?: string }
    case 'CHECK_CACHE': {
      const { url } = data || {};

      if (!url) {
        respond({ cached: false, error: 'url is required' });
        return;
      }

      try {
        const cache = await caches.open(CACHE_NAME);
        const response = await cache.match(url);

        respond({ cached: !!response });
      } catch (error) {
        respond({ cached: false, error: error.message });
      }

      break;
    }

    // Get raw cached response for an asset (for decoding)
    // data: { url: string }
    // response: { found: boolean, data?: ArrayBuffer, error?: string }
    case 'GET_CACHED': {
      const { url } = data || {};

      if (!url) {
        respond({ found: false, error: 'url is required' });
        return;
      }

      try {
        const cache = await caches.open(CACHE_NAME);
        const response = await cache.match(url);

        if (response) {
          const arrayBuffer = await response.arrayBuffer();

          respond({ found: true, data: arrayBuffer }, [arrayBuffer]);
        } else {
          respond({ found: false });
        }
      } catch (error) {
        respond({ found: false, error: error.message });
      }

      break;
    }

    default:
      respond({ error: `Unknown message type: ${type}` });
  }
});
