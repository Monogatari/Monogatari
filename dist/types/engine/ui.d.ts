import type { VisualNovelEngine } from '../lib/types/Monogatari';
export declare const showAlert: (engine: VisualNovelEngine, id: string, options: Record<string, unknown>) => void;
export declare const dismissAlert: (engine: VisualNovelEngine, id?: string | null) => void;
/**
 * Show the message asking the player to rotate their device when the
 * Orientation setting asks for one the device isn't held in, and remove it
 * when the device is turned. The player can also close it with its button and
 * keep playing, for example when their device's rotation is locked.
 */
export declare const updateOrientationWarning: (engine: VisualNovelEngine) => void;
/**
 * Check the orientation again each time the device is turned.
 */
export declare const watchOrientation: (engine: VisualNovelEngine) => void;
/** Take away the message showAllowPlayback () showed, if it's there. */
export declare const hideAllowPlayback: (engine: VisualNovelEngine) => void;
/**
 * Show the message that asks the player to allow audio, which the browser
 * holds back until the player taps, clicks or presses a key on the page:
 * on the main menu and game screens, until the player clicks it (which runs
 * `allow`) or the game takes it away. One shows at a time.
 */
export declare const showAllowPlayback: (engine: VisualNovelEngine, allow?: () => void) => void;
export declare const playAmbient: (engine: VisualNovelEngine) => void;
export declare const stopAmbient: (engine: VisualNovelEngine) => void;
/**
 * @static autoPlay - Enable or disable the autoplay feature which allows the
 * game to play itself (of sorts), it will go through the dialogs alone but
 * will wait when user interaction is needed.
 *
 * @param {boolean} enable - Wether the auto play feature will be enabled (true)
 * or disabled (false);
 */
export declare const autoPlay: (engine: VisualNovelEngine, enable: boolean) => void;
export declare const skip: (engine: VisualNovelEngine, enable: boolean) => void;
export declare const hideScreens: (engine: VisualNovelEngine) => void;
/**
 * Capture the current game screen as a JPEG Blob
 */
export declare const captureGameScreenshot: (engine: VisualNovelEngine) => Promise<Blob | null>;
export declare const showScreen: (engine: VisualNovelEngine, screen: string) => void;
export declare const showMainScreen: (engine: VisualNovelEngine) => void;
export declare const showSplashScreen: (engine: VisualNovelEngine) => void;
/**
 * @static distractionFree - Enable or disable the distraction free mode
 * where the dialog box is hidden so that the player can look at the characters
 * and background with no other elements on the way. A 'transparent' class
 * is added to the quick menu when this mode is enabled.
 */
export declare const distractionFree: (engine: VisualNovelEngine) => void;
export declare const resize: (engine: VisualNovelEngine, _element: unknown, proportionWidth: number, proportionHeight: number) => void;
export declare const goBack: (engine: VisualNovelEngine, event: Event, selector: string) => void;
export declare const displayInitialScreen: (engine: VisualNovelEngine) => void;
//# sourceMappingURL=ui.d.ts.map