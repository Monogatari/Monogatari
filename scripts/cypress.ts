/**
 * Runs Cypress in a real Chrome-family browser that this machine has.
 *
 * Cypress's own Electron can't take screenshots on machines without a GPU
 * (software GL), so the specs run in Google Chrome, which CI uses, or in
 * Chromium where Chrome isn't installed (common on Linux servers).
 *
 *   bun scripts/cypress.ts run [--spec '<glob>'] [...]    (bun run test)
 *   bun scripts/cypress.ts open                            (bun run test:open)
 *
 * Every argument goes to Cypress. The browser, first match wins:
 *   1. a `--browser` argument, passed through as it is;
 *   2. the MONOGATARI_CYPRESS_BROWSER environment variable (a name Cypress
 *      knows, such as `firefox`, or the path of a browser's executable);
 *   3. `chromium`, when Chromium is on the PATH and Google Chrome is nowhere
 *      Cypress looks;
 *   4. `chrome`: Cypress finds it in its usual places, or lists the browsers
 *      it did find.
 */

import { existsSync } from 'fs';
import { join } from 'path';

const BROWSER_VARIABLE = 'MONOGATARI_CYPRESS_BROWSER';

// Google Chrome's executables on the PATH (Linux) and its usual install
// locations (macOS, Windows), where Cypress finds it by name.
const CHROME_COMMANDS = ['google-chrome', 'google-chrome-stable', 'chrome'];

const CHROME_LOCATIONS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
];

const CHROMIUM_COMMANDS = ['chromium', 'chromium-browser'];

const CYPRESS_ARGUMENTS = process.argv.slice(2);

const hasExplicitBrowser = (cypressArguments: string[]): boolean => {
  return cypressArguments.some((argument) => {
    return argument === '--browser' || argument === '-b' || argument.startsWith('--browser=');
  });
};

const chromeInstalled = (): boolean => {
  return CHROME_COMMANDS.some((command) => Bun.which(command) !== null)
    || CHROME_LOCATIONS.some((location) => existsSync(location));
};

const chromiumInstalled = (): boolean => {
  return CHROMIUM_COMMANDS.some((command) => Bun.which(command) !== null);
};

const chooseBrowser = (cypressArguments: string[]): string | null => {
  if (hasExplicitBrowser(cypressArguments)) {
    return null;
  }

  const configured = process.env[BROWSER_VARIABLE]?.trim();

  if (configured) {
    return configured;
  }

  if (!chromeInstalled() && chromiumInstalled()) {
    process.stderr.write(`[cypress] Google Chrome isn't installed here: running in Chromium (set ${BROWSER_VARIABLE} to choose another browser).\n`);

    return 'chromium';
  }

  return 'chrome';
};

const BROWSER = chooseBrowser(CYPRESS_ARGUMENTS);
const FINAL_ARGUMENTS = BROWSER === null ? CYPRESS_ARGUMENTS : [...CYPRESS_ARGUMENTS, '--browser', BROWSER];

const CYPRESS = Bun.spawn(['bunx', 'cypress', ...FINAL_ARGUMENTS], {
  stdin: 'inherit',
  stdout: 'inherit',
  stderr: 'inherit',
});

process.exit(await CYPRESS.exited);
