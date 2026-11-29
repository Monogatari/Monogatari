import { Platform } from '@aegis-framework/artemis';

/**
 * Whether a browser opened the game from a file (`file://`, by
 * double-clicking `index.html`) rather than from a web host or a local
 * server.
 *
 * A browser that opened the game from a file treats the game's own files as
 * another site's: it won't let the page read their data, so audio plays
 * through an `<audio>` element, without effects.
 *
 * The desktop apps (Electron loads the game from files too) and Cordova
 * aren't browsers opening a file: they let the page read its own files, so
 * audio works there as it does served.
 */
export const openedFromFile = (): boolean => {
  return typeof location !== 'undefined'
    && location.protocol === 'file:'
    && !Platform.desktopApp
    && !Platform.cordova;
};

export default openedFromFile;
