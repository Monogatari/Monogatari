import { watch } from 'fs';
import { extname, join, normalize, relative, sep } from 'path';

const PORT = Number(process.env.PORT) || 5100;
const ROOT = import.meta.dir;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

// Folders the watcher ignores: the desktop builds and installed packages.
const IGNORED_FOLDERS = ['node_modules', 'build', '.git'];

// Changes that arrive this close together make one reload.
const RELOAD_DELAY = 100;

// The page's Content-Security-Policy allows scripts from the game's own
// address only, so the live reload is a file, not an inline script.
const LIVE_RELOAD_PATH = '/__live-reload.js';
const LIVE_RELOAD_EVENTS_PATH = '/__live-reload';
const LIVE_RELOAD_TAG = `<script src="${LIVE_RELOAD_PATH}"></script>`;

// Reloads the page when a file of the game changes. The service worker keeps
// a copy of each picture and sound, so the changed files are deleted from its
// cache first, and the reload shows them at once.
const LIVE_RELOAD_SCRIPT = `
'use strict';

(() => {
  const events = new EventSource ('${LIVE_RELOAD_EVENTS_PATH}');
  let lostConnection = false;

  const forget = async (paths) => {
    if (!('caches' in window)) {
      return;
    }

    const keys = await caches.keys ();

    for (const key of keys) {
      const cache = await caches.open (key);

      for (const path of paths) {
        await cache.delete (new URL (path, location.origin).href);
      }
    }
  };

  events.onmessage = async (event) => {
    await forget (JSON.parse (event.data)).catch (() => {});
    location.reload ();
  };

  events.onerror = () => {
    lostConnection = true;
  };

  // The server restarted: files may have changed meanwhile.
  events.onopen = () => {
    if (lostConnection) {
      location.reload ();
    }
  };
}) ();
`;

const LISTENERS = new Set<ReadableStreamDefaultController<Uint8Array>>();

const encoder = new TextEncoder();
let changedPaths = new Set<string>();
let reloadTimer: ReturnType<typeof setTimeout> | null = null;

const isIgnored = (path: string): boolean => {
  const firstFolder = path.split(sep)[0];

  return IGNORED_FOLDERS.includes(firstFolder);
};

const sendReload = (): void => {
  const message = encoder.encode(`data: ${JSON.stringify([...changedPaths])}\n\n`);

  changedPaths = new Set();
  reloadTimer = null;

  for (const listener of LISTENERS) {
    listener.enqueue(message);
  }
};

watch(ROOT, { recursive: true }, (_event, filename) => {
  if (!filename || isIgnored(filename)) {
    return;
  }

  changedPaths.add(`/${filename.split(sep).join('/')}`);

  if (reloadTimer === null) {
    reloadTimer = setTimeout(sendReload, RELOAD_DELAY);
  }
});

const liveReloadEvents = (): Response => {
  let controller: ReadableStreamDefaultController<Uint8Array>;

  const stream = new ReadableStream<Uint8Array>({
    start(streamController) {
      controller = streamController;
      LISTENERS.add(controller);
      controller.enqueue(encoder.encode(': connected\n\n'));
    },
    cancel() {
      LISTENERS.delete(controller);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
    },
  });
};

// The file a request asks for, or null when it's outside the game's folder.
const filePathFor = (pathname: string): string | null => {
  let decoded: string;

  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const path = normalize(join(ROOT, decoded));
  const inside = relative(ROOT, path);

  if (inside.startsWith('..')) {
    return null;
  }

  return path;
};

Bun.serve({
  port: PORT,
  idleTimeout: 0,
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;

    if (pathname === LIVE_RELOAD_EVENTS_PATH) {
      return liveReloadEvents();
    }

    if (pathname === LIVE_RELOAD_PATH) {
      return new Response(LIVE_RELOAD_SCRIPT, {
        headers: { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-cache' },
      });
    }

    const filePath = filePathFor(pathname);

    if (filePath === null) {
      return new Response('Not Found', { status: 404 });
    }

    const file = Bun.file(filePath);

    if (!(await file.exists())) {
      return new Response('Not Found', { status: 404 });
    }

    const extension = extname(filePath);

    const headers = {
      'Content-Type': MIME_TYPES[extension] || file.type || 'application/octet-stream',

      // While you work on the game, the browser asks for every file again.
      'Cache-Control': 'no-cache',
    };

    // Add the live reload to every page.
    if (extension === '.html') {
      const html = await file.text();

      const injected = html.includes('</body>')
        ? html.replace('</body>', `${LIVE_RELOAD_TAG}</body>`)
        : `${html}${LIVE_RELOAD_TAG}`;

      return new Response(injected, { headers });
    }

    return new Response(file, { headers });
  },
});

console.log(`Dev server running at http://localhost:${PORT}`);
