import type { VisualNovelEngine } from '../lib/types/Monogatari';

const ANNOUNCER_SELECTOR = '[data-ui="announcer"]';

// The live region is emptied first and filled a moment later, so a line that
// repeats the one before it is still read.
const ANNOUNCEMENT_DELAY = 50;

/**
 * The text of a piece of HTML, as a screen reader would read it. DOMParser
 * builds a document that runs no scripts and loads no images.
 */
const plainText = (html: string): string => {
  const parsed = new DOMParser().parseFromString(html, 'text/html');

  return (parsed.body.textContent ?? '').replace(/\s+/g, ' ').trim();
};

/**
 * Have screen readers read a text aloud, without showing it. The text goes
 * into a hidden live region that screen readers announce when it changes.
 */
export const announce = (engine: VisualNovelEngine, text: string): void => {
  const root = engine.element().get(0);

  if (!root) {
    return;
  }

  let region = root.querySelector(ANNOUNCER_SELECTOR);

  if (!region) {
    region = document.createElement('div');
    region.setAttribute('data-ui', 'announcer');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.classList.add('visually-hidden');
    root.appendChild(region);
  }

  const liveRegion = region;
  liveRegion.textContent = '';

  setTimeout(() => {
    liveRegion.textContent = text;
  }, ANNOUNCEMENT_DELAY);
};

/**
 * Announce a line of dialog with the name of who says it. The text box types
 * the line one letter at a time, which a live region on the text box itself
 * would read letter by letter, so the whole line is announced here instead.
 * Lines are not announced while the player skips through them.
 */
export const announceDialog = (engine: VisualNovelEngine, character: { name?: unknown } | undefined, dialog: string): void => {
  if (engine.global('skip')) {
    return;
  }

  const text = plainText(dialog);
  const name = typeof character?.name === 'string' ? plainText(engine.replaceVariables(character.name)) : '';

  announce(engine, name !== '' ? `${name}: ${text}` : text);
};

/**
 * Give a character's sprite the text a screen reader reads for it: the
 * character's name and the sprite's name, such as "Yui, happy". A layered
 * sprite is one image made of several, so it gets the img role instead.
 */
export const describeSprite = (engine: VisualNovelEngine, element: Element | undefined, character: { name?: unknown } | undefined, characterId: string, sprite: string): void => {
  if (!element) {
    return;
  }

  const name = typeof character?.name === 'string' ? plainText(engine.replaceVariables(character.name)) : characterId;
  const description = `${name}, ${sprite}`;

  if (element instanceof HTMLImageElement) {
    element.alt = description;
  } else {
    element.setAttribute('role', 'img');
    element.setAttribute('aria-label', description);
  }
};
