import deeply from 'deeply';

import { FancyError } from '../lib/FancyError';
import type { Character } from '../lib/types';
import type { VisualNovelEngine } from '../lib/types/Monogatari';

// The second words of the actions that start with "show" or "hide", so a
// character named "show" is caught as well as one named "jump".
const ACTION_SECOND_WORDS = ['character', 'image', 'background', 'scene', 'textbox', 'message', 'particles', 'video', 'canvas', 'notification'];

const merge = deeply.bind({});

/**
 * The character identifiers a line of dialog can't start with, because a
 * registered action reads a statement starting with that word as its own:
 * `jump Hello` jumps instead of having "jump" say "Hello".
 */
export const findActionWordCharacters = (engine: VisualNovelEngine, identifiers: string[]): string[] => {
  const actions = engine.actions().filter((action) => action.id !== 'Dialog');

  return identifiers.filter((identifier) => {
    const statements = [
      [identifier, 'Hello'],
      ...ACTION_SECOND_WORDS.map((word) => [identifier, word, 'Hello']),
    ];

    return actions.some((action) => {
      return statements.some((statement) => {
        try {
          return action.matchString(statement) === true;
        } catch {
          return false;
        }
      });
    });
  });
};

/**
 * Show an error naming the characters whose identifier is an action word.
 */
export const checkCharacterIdentifiers = (engine: VisualNovelEngine, identifiers: string[]): void => {
  const clashes = findActionWordCharacters(engine, identifiers);

  if (clashes.length > 0) {
    FancyError.show('engine:characters:action_word', {
      characters: clashes.join(', '),
    });
  }
};

export const characters = (engine: VisualNovelEngine, object: Record<string, Character> | null = null): Record<string, Character> => {
  if (object !== null) {
    // const identifiers = Object.keys (object);
    // for (const id of identifiers) {
    //   engine.character (id, object[id]);
    // }
    engine._characters = merge(engine._characters, object) as Record<string, Character>;

    // Characters registered before the game starts are checked when it does
    if (engine.global('_didInit') === true) {
      checkCharacterIdentifiers(engine, Object.keys(object));
    }
  }

  return engine._characters;
};

export const character = (engine: VisualNovelEngine, id: string, object: Partial<Character> | null = null): Character | undefined => {
  if (object !== null) {
    if (typeof engine._characters[id] !== 'undefined') {
      engine._characters[id] = merge(engine._characters[id], object) as Character;
    } else {
      engine._characters[id] = object as Character;

      if (engine.global('_didInit') === true) {
        checkCharacterIdentifiers(engine, [id]);
      }
    }
  } else {
    const character = engine._characters[id];

    // Translate the old character properties into the new ones
    if (typeof character !== 'undefined') {
      if (typeof character.Images === 'object') {
        character.sprites = merge({}, character.Images);
        delete character.Images;
      }

      if (typeof character.Directory === 'string') {
        character.directory = character.Directory;
        delete character.Directory;
      }

      if (typeof character.Color === 'string') {
        character.color = character.Color;
        delete character.Color;
      }

      if (typeof character.Name === 'string') {
        character.name = character.Name;
        delete character.Name;
      }

      if (typeof character.Face === 'string') {
        character.default_expression = character.Face;
        delete character.Face;
      }

      if (typeof character.Side === 'object') {
        character.expressions = character.Side;
        delete character.Side;
      }

      if (typeof character.TypeAnimation === 'boolean') {
        character.type_animation = character.TypeAnimation;
        delete character.TypeAnimation;
      }
    }

    return character;
  }
};
