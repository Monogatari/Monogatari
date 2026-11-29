import { watch } from 'fs';
import { mkdir } from 'fs/promises';
import { extname, join } from 'path';

const OUT_DIR_BROWSER = './dist/engine/core';
const OUT_DIR_DEBUG = './dist/engine/debug';
const OUT_DIR_MODULE = './lib';
const OUT_DIR_TYPES = './dist/types';
const SRC_DIR = './src';
const DEBUG_DIR = './debug';

// Changes that arrive this close together make one rebuild.
const WATCH_DELAY = 100;

const COMMON_BUILD_OPTIONS = {
  target: 'browser' as const,
  format: 'esm' as const,
  sourcemap: 'linked' as const,
  minify: true,
};

// Parse CLI arguments
const ARGS = process.argv.slice(2);

const FLAGS = new Set(ARGS);

/**
 * Build the ES module version
 */
const buildModule = async (): Promise<void> => {
  console.log('📦 Building ES module...');

  const result = await Bun.build({
    entrypoints: [join(SRC_DIR, 'index.ts')],
    outdir: OUT_DIR_MODULE,
    naming: 'monogatari.module.js',
    ...COMMON_BUILD_OPTIONS,
  });

  if (!result.success) {
    console.error('❌ Module build failed:');

    for (const log of result.logs) {
      console.error(log);
    }

    throw new Error('Module build failed');
  }

  console.log('✅ ES module built successfully');
};

/**
 * Build the browser bundle version
 */
const buildBrowser = async (): Promise<void> => {
  console.log('🌐 Building browser bundle...');

  const result = await Bun.build({
    entrypoints: [join(SRC_DIR, 'browser.ts')],
    outdir: OUT_DIR_BROWSER,
    naming: 'monogatari.js',
    target: 'browser',
    format: 'iife',
    sourcemap: 'linked',
    minify: true,
  });

  if (!result.success) {
    console.error('❌ Browser build failed:');

    for (const log of result.logs) {
      console.error(log);
    }

    throw new Error('Browser build failed');
  }

  console.log('✅ Browser bundle built successfully');
};

/**
 * Build the debug script for browser
 */
const buildDebug = async (): Promise<void> => {
  console.log('🐛 Building debug script...');

  const result = await Bun.build({
    entrypoints: [join(DEBUG_DIR, 'index.js')],
    outdir: OUT_DIR_DEBUG,
    naming: 'debug.js',
    target: 'browser',
    format: 'iife',
    sourcemap: 'linked',
    minify: true,
  });

  if (!result.success) {
    console.error('❌ Debug build failed:');

    for (const log of result.logs) {
      console.error(log);
    }

    throw new Error('Debug build failed');
  }

  console.log('✅ Debug script built successfully');
};

/**
 * Build CSS
 */
const buildCSS = async (): Promise<void> => {
  console.log('🎨 Building CSS...');

  const result = await Bun.build({
    entrypoints: [join(SRC_DIR, 'index.css')],
    outdir: OUT_DIR_BROWSER,
    naming: 'monogatari.css',
    minify: true,
    sourcemap: 'linked',
  });

  if (!result.success) {
    console.error('❌ CSS build failed:');

    for (const log of result.logs) {
      console.error(log);
    }

    throw new Error('CSS build failed');
  }

  console.log('✅ CSS built successfully');
};

/**
 * Build TypeScript declaration files
 */
const buildTypes = async (): Promise<void> => {
  console.log('📝 Building type declarations...');

  // The project's own TypeScript, not whichever tsc is first on the PATH: a
  // different version writes different declaration maps.
  const typescript = Bun.resolveSync('typescript/bin/tsc', import.meta.dir);

  const proc = Bun.spawn([process.execPath, typescript, '--emitDeclarationOnly', '--noEmit', 'false', '--rootDir', SRC_DIR, '--declarationDir', OUT_DIR_TYPES], {
    stdout: 'inherit',
    stderr: 'inherit',
  });

  const exitCode = await proc.exited;

  if (exitCode !== 0) {
    console.error('❌ Type declarations build failed');
    throw new Error('Type declarations build failed');
  }

  if (!(await Bun.file(join(OUT_DIR_TYPES, 'index.d.ts')).exists())) {
    console.error(`❌ Type declarations build emitted no ${join(OUT_DIR_TYPES, 'index.d.ts')}`);
    throw new Error('Type declarations build failed');
  }

  console.log('✅ Type declarations built successfully');
};

type WatchTarget = 'browser' | 'css' | 'debug';

const BUILDERS: Record<WatchTarget, () => Promise<void>> = {
  browser: buildBrowser,
  css: buildCSS,
  debug: buildDebug,
};

// Which build a changed file needs: the stylesheet for CSS under src/, the
// debug module for anything under debug/, the engine bundle for the rest.
const targetFor = (folder: string, filename: string): WatchTarget => {
  if (folder === DEBUG_DIR) {
    return 'debug';
  }

  return extname(filename) === '.css' ? 'css' : 'browser';
};

/**
 * Rebuild the engine bundle, the stylesheet and the debug module (or the ones
 * given) into dist/engine/ whenever their sources change, with the same
 * options as the full build. A failed rebuild is reported and the watch goes
 * on.
 */
const watchMode = async (targets: Set<WatchTarget>): Promise<void> => {
  console.log('👀 Starting watch mode...');

  const running = new Map<WatchTarget, Promise<void>>();
  const pending = new Set<WatchTarget>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const build = async (target: WatchTarget): Promise<void> => {
    try {
      await BUILDERS[target]();
    } catch (error) {
      console.error(error);
      console.error('⚠️  Fix the error above and save again: still watching.');
    }
  };

  const rebuild = (): void => {
    timer = null;

    for (const target of pending) {
      const previous = running.get(target) ?? Promise.resolve();
      const next = previous.then(() => build(target));

      running.set(target, next);
    }

    pending.clear();
  };

  const queue = (target: WatchTarget): void => {
    if (!targets.has(target)) {
      return;
    }

    pending.add(target);

    if (timer === null) {
      timer = setTimeout(rebuild, WATCH_DELAY);
    }
  };

  await Promise.all([...targets].map((target) => build(target)));

  for (const folder of [SRC_DIR, DEBUG_DIR]) {
    watch(folder, { recursive: true }, (_event, filename) => {
      if (filename) {
        queue(targetFor(folder, filename));
      }
    });
  }

  console.log('🔄 Watching for changes... (Press Ctrl+C to stop)');
};

// Ensure output directories exist
await mkdir(OUT_DIR_BROWSER, { recursive: true });
await mkdir(OUT_DIR_DEBUG, { recursive: true });
await mkdir(OUT_DIR_MODULE, { recursive: true });

// Execute based on flags
try {
  if (FLAGS.has('--watch')) {
    // `--watch` alone watches all three; with `--browser`, `--css` or
    // `--debug`, only those.
    const chosen = (['browser', 'css', 'debug'] as WatchTarget[]).filter((target) => FLAGS.has(`--${target}`));

    await watchMode(new Set(chosen.length > 0 ? chosen : ['browser', 'css', 'debug']));
  } else if (FLAGS.has('--module')) {
    await buildModule();
  } else if (FLAGS.has('--browser')) {
    await buildBrowser();
  } else if (FLAGS.has('--css')) {
    await buildCSS();
  } else if (FLAGS.has('--debug')) {
    await buildDebug();
  } else if (FLAGS.has('--types')) {
    await buildTypes();
  } else {
    // Build all
    console.log('🚀 Starting full build...\n');

    await Promise.all([
      buildModule(),
      buildBrowser(),
      buildCSS(),
      buildDebug(),
    ]);

    await buildTypes();

    console.log('\n🎉 Build completed successfully!');
  }
} catch (error) {
  console.error(error);
  process.exit(1);
}
