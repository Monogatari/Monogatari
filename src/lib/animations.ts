const END_ANIMATION_PREFIX = 'end-';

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
export const findEndAnimation = (classes: string[]): EndAnimation | undefined => {
  const className = classes.find((name) => {
    return name.startsWith(END_ANIMATION_PREFIX) && name.length > END_ANIMATION_PREFIX.length;
  });

  if (typeof className === 'undefined') {
    return undefined;
  }

  return {
    className,
    animation: className.slice(END_ANIMATION_PREFIX.length),
  };
};

/**
 * Whether a CSS animation is running or about to start on the element, so an
 * `animationend` event will come for it. Call it after adding the classes:
 * reading the animations brings the element's styles up to date first.
 */
export const isAnimating = (element: Element | null | undefined): boolean => {
  if (!element) {
    return false;
  }

  if (typeof element.getAnimations === 'function') {
    return element.getAnimations().some((animation) => {
      const isCSSAnimation = typeof CSSAnimation === 'undefined' || animation instanceof CSSAnimation;

      return isCSSAnimation && animation.playState !== 'finished';
    });
  }

  const { animationName } = window.getComputedStyle(element);

  return animationName !== '' && animationName !== 'none';
};

/**
 * Remove an element once its own exit animation ends, or at once when the
 * classes it was given start no animation (an `animationend` would never come).
 * Animations of its children, such as the layers of a layered sprite, bubble
 * up as `animationend` too, so only the element's own one counts.
 */
export const removeAfterAnimation = (element: Element | null | undefined): void => {
  if (!element) {
    return;
  }

  if (!isAnimating(element)) {
    element.remove();
    return;
  }

  element.addEventListener('animationend', (event) => {
    if (event.target === element && (element as HTMLElement).dataset.visibility === 'invisible') {
      element.remove();
    }
  });
};
