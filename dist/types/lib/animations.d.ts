/**
 * An `end-<animation>` class on a sprite or image, and the animation it asks
 * to play when the element leaves the screen.
 */
export interface EndAnimation {
    className: string;
    animation: string;
}
/**
 * Find the `end-<animation>` class among an element's classes. The animation
 * is everything after `end-`, so `end-shake-hard` plays `shake-hard`.
 */
export declare const findEndAnimation: (classes: string[]) => EndAnimation | undefined;
/**
 * Whether a CSS animation is running or about to start on the element, so an
 * `animationend` event will come for it. Call it after adding the classes:
 * reading the animations brings the element's styles up to date first.
 */
export declare const isAnimating: (element: Element | null | undefined) => boolean;
/**
 * Remove an element once its own exit animation ends, or at once when the
 * classes it was given start no animation (an `animationend` would never come).
 * Animations of its children, such as the layers of a layered sprite, bubble
 * up as `animationend` too, so only the element's own one counts.
 */
export declare const removeAfterAnimation: (element: Element | null | undefined) => void;
//# sourceMappingURL=animations.d.ts.map