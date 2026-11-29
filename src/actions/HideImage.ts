import { ActionApplyResult, ActionInstance, ActionRevertResult, HideImageItem } from '../lib/types';
import Action from './../lib/Action';
import { findEndAnimation, removeAfterAnimation } from './../lib/animations';
import { FancyError } from './../lib/FancyError';

export class HideImage extends Action {
  static override id = 'Hide::Image';

  static override matchString([hide, type]: string[]): boolean {
    return hide === 'hide' && type === 'image';
  }

  asset: string;
  element: any;
  classes: string[];
  position: string | undefined;

  /**
   * Whether going back used this statement's record in the `hideImage`
   * history, which didRevert() then takes off.
   */
  recorded: boolean = false;

  constructor([hide, type, asset, ...classes]: string[]) {
    super();
    this.asset = asset;

    this.element = this.engine.element().find(`[data-image="${this.asset}"]`);

    // The word after `at` is the position the image leaves from
    const atPosition = classes.indexOf('at');
    this.position = atPosition > -1 ? classes[atPosition + 1] : undefined;

    this.classes = classes.filter((c) => (c !== 'at' && c !== 'with'));
  }

  override async willApply(): Promise<void> {
    if (!this.element.exists()) {
      FancyError.show('action:hide_image:not_shown', {
        asset: this.asset,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
      throw new Error('Attempted to hide an image that was not being shown.');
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
      // If it was, we'll set that position to the image
      this.element.data('position', this.position);
    }

    this.element.addClass('animated');

    // An end-<animation> class given when the image was shown plays now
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

    for (const newClass of this.classes) {
      if (newClass) {
        this.element.addClass(newClass);
      }
    }

    // Each image leaves when its animation ends, or at once when the classes
    // start none (a position or a class that isn't an animation)
    this.element.data('visibility', 'invisible');

    this.element.each((image: HTMLElement) => {
      removeAfterAnimation(image);
    });
  }

  override async didApply({ updateHistory = true }: { updateHistory?: boolean; updateState?: boolean } = {}): Promise<ActionApplyResult> {
    const images = this.engine.state('images') as string[];
    const isThisImage = (item: string): boolean => item.split(' ')[2] === this.asset;

    // Every copy of the image leaves, so going back has to bring each one
    if (updateHistory) {
      (this.engine.history('hideImage') as HideImageItem[]).push({
        asset: this.asset,
        statements: images.filter(isThisImage),
      });
    }

    this.engine.state({ images: images.filter((item) => !isThisImage(item)) });
    return { advance: true };
  }

  /**
   * Show a copy of the image again from its `show image` statement, without
   * adding it to the image history again.
   */
  async showAgain(statement: string): Promise<void> {
    const action = this.engine.prepareAction(statement, { cycle: 'Application' }) as ActionInstance | null;

    if (action !== null) {
      await action.willApply();
      await action.apply();
      await action.didApply({ updateHistory: false, updateState: true });
    }
  }

  override async willRevert(): Promise<void> {
    if (this.engine.history('image').length === 0) {
      return Promise.reject('Image history was empty.');
    }
  }

  override async revert(): Promise<void> {
    const hidden = this.engine.history('hideImage') as HideImageItem[];
    const record = hidden[hidden.length - 1];

    if (typeof record !== 'undefined' && record.asset === this.asset) {
      this.recorded = true;

      for (const statement of record.statements) {
        await this.showAgain(statement);
      }

      return;
    }

    // A hide played before 2.9.0 (in a game loaded from an older save) left
    // no record: show the image's last statement again.
    const history = this.engine.history('image') as string[];

    for (let i = history.length - 1; i >= 0; i--) {
      const last = history[i];
      const [, , asset] = last.split(' ');

      if (asset === this.asset) {
        await this.showAgain(last);
        return;
      }
    }

    throw new Error('Could not find a previous state to revert to');
  }

  override async didRevert(): Promise<ActionRevertResult> {
    if (this.recorded) {
      (this.engine.history('hideImage') as HideImageItem[]).pop();
    }

    return { advance: true, step: true };
  }
}

export default HideImage;
