/**
 * =============================================================================
 * Monogatari Core Engine
 * =============================================================================
 */
/**
 * =============================================================================
 * Global Vendor Libraries
 * -----------------------------------------------------------------------------
 * These are third party libraries that must be globally imported in order for
 * Monogatari to work correctly.
 * =============================================================================
 */
import '@fortawesome/fontawesome-free/js/all';
import Monogatari from './monogatari';
/**
 * =============================================================================
 * Exported Vendor Libraries
 * -----------------------------------------------------------------------------
 * These are third party libraries that Monogatari uses for certain functions
 * and may be helpful for the developers.
 * =============================================================================
 */
export * from '@aegis-framework/artemis';
export { tsParticles } from '@tsparticles/engine';
export * from '@tsparticles/slim';
export * as RandomJS from './vendor/random-js';
export * as Luxon from 'luxon';
/**
 * Export Monogatari Core
 */
export { default as Action } from './lib/Action';
export { default as Component } from './lib/Component';
export { default as ShadowComponent } from './lib/ShadowComponent';
export * from './lib/ScreenComponent';
export * from './lib/MenuComponent';
export * from './lib/FancyError';
/**
 * The engine's types, for games and extensions written in TypeScript:
 * StaticAction, StateMap, HistoryMap, GlobalsMap, GameSettings and the rest.
 * Add your own keys to the maps with declaration merging:
 *
 *   declare module '@monogatari/core' {
 *     interface StateMap { stamps: string[] }
 *   }
 */
export type * from './lib/types';
import AudioPlayer from './lib/AudioPlayer';
export { AudioPlayer };
export default Monogatari;
//# sourceMappingURL=index.d.ts.map