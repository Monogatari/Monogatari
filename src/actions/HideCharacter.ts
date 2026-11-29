import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { findEndAnimation, removeAfterAnimation } from './../lib/animations';
import { FancyError } from './../lib/FancyError';

export class HideCharacter extends Action {
  static override id = 'Hide::Character';

  static override matchString([hide, type, identifier]: string[]): boolean {
    // A statement without a character is still this action's, so it can say what's missing
    return hide === 'hide' && type === 'character' && (typeof identifier !== 'string' || identifier.indexOf(':') === -1);
  }

  asset: string;
  element: any;
  classes: string[];
  position: string | undefined;

  constructor([hide, type, asset, ...classes]: string[]) {
    super();
    this.asset = asset;

    if (typeof this.engine.character(this.asset) !== 'undefined') {
      this.element = this.engine.element().find(`[data-character="${this.asset}"]`).last();
    }

    // The word after `at` is the position the character leaves from
    const atPosition = classes.indexOf('at');
    this.position = atPosition > -1 ? classes[atPosition + 1] : undefined;

    this.classes = classes.filter((c) => (c !== 'at' && c !== 'with'));
  }

  override async willApply(): Promise<void> {
    // The error waits until here, when the statement is known, so it can name it
    if (typeof this.element === 'undefined') {
      FancyError.show('action:hide_character:character_not_found', {
        asset: this.asset ?? '',
        availableCharacters: Object.keys(this.engine.characters()),
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
      throw new Error(`Character "${this.asset}" not found.`);
    }

    if (!this.element.exists()) {
      FancyError.show('action:hide_character:not_shown', {
        asset: this.asset,
        availableCharacters: Object.keys(this.engine.characters()),
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
      throw new Error('Attempted to hide a character that was not being shown.');
    }
  }

  override async apply(): Promise<void> {
    const currentPosition = this.element.data('position');
    const hasPosition = typeof this.position === 'string';

    const oldClasses = [...this.element.get(0).classList];

    for (const oldClass of oldClasses) {
      if (oldClass !== currentPosition || hasPosition) {
        this.element.removeClass(oldClass);
      }
    }

    if (hasPosition) {
      // If it was, we'll set that position to the character
      this.element.data('position', this.position);
    }

    this.element.addClass('animated');

    // An end-<animation> class given when the character was shown plays now
    const endAnimation = findEndAnimation(oldClasses);

    if (typeof endAnimation !== 'undefined') {
      this.element.addClass(endAnimation.animation);
    }

    const durationPosition = this.classes.indexOf('duration');

    if (durationPosition > -1) {
      this.element.style('animation-duration', this.classes[durationPosition + 1]);
    } else {
      this.element.style('animation-duration', '');
    }

    for (const className of this.classes) {
      if (className) {
        this.element.addClass(className);
      }
    }

    // The sprite leaves when its animation ends, or at once when the classes
    // start none (a position or a class that isn't an animation)
    this.element.data('visibility', 'invisible');
    removeAfterAnimation(this.element.get(0));
  }

  override async didApply(): Promise<ActionApplyResult> {
    const characters = this.engine.state('characters').filter((item: string) => {
      const [show, character, asset] = item.split(' ');
      return asset !== this.asset;
    });

    const experimentalFeatures = this.engine.setting('ExperimentalFeatures');

    if (experimentalFeatures) {
      const characterLayers = this.engine.state('characterLayers').filter((item: string) => {
        const [show, character, asset] = item.split(' ');
        const [id, layer] = asset.split(':');
        return id !== this.asset;
      });

      this.engine.state({ characters, characterLayers });
    } else {
      this.engine.state({ characters });
    }

    return { advance: true };
  }

  override async willRevert(): Promise<void> {
    if (this.engine.history('character').length <= 0) {
      return Promise.reject();
    }
  }

  override async revert(): Promise<void> {
    const history = this.engine.history('character') as { statement: string; previous: string | null }[];

    for (let i = history.length - 1; i >= 0; i--) {
      const { statement } = history[i];
      const [, , asset] = statement.split(' ');

      if (asset === this.asset) {
        const action = this.engine.prepareAction(statement, { cycle: 'Application' }) as import('../lib/types').ActionInstance | null;

        if (action !== null) {
          await action.apply();
          await action.didApply({ updateHistory: false, updateState: true });
        }

        return;
      }
    }

    throw new Error('Failed to revert HideCharacter');
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default HideCharacter;
