import type TextBox from './../components/text-box';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

export class HideTextBox extends Action {
  static override id = 'Hide::TextBox';

  static override async setup(): Promise<void> {
    this.engine.state({
      textboxHidden: false,
    });
  }

  static override async reset(): Promise<void> {
    this.engine.state({
      textboxHidden: false,
    });

    // The next game starts with the text box showing, even if this one
    // ended with it hidden
    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
    textBox?.setState({ hidden: false });
  }

  static override async onLoad(): Promise<void> {
    if (this.engine.state('textboxHidden') === true) {
      const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
      textBox?.setState({ hidden: true });
    }
  }

  static override matchString([hide, type]: string[]): boolean {
    return hide === 'hide' && type === 'textbox';
  }

  // Whether the text box is hidden again once this statement is reverted
  restoredHidden = false;

  override async apply(): Promise<void> {
    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
    textBox?.setState({ hidden: true });
  }

  override async didApply(): Promise<ActionApplyResult> {
    // Whether it was hidden before, so going back restores exactly that
    this.engine.history('textbox').push(this.engine.state('textboxHidden') === true);
    this.engine.state({ textboxHidden: true });
    return { advance: true };
  }

  override async revert(): Promise<void> {
    const wasHidden = this.engine.history('textbox').pop();

    // A save from before 2.9.0 has no entry: show the text box, as going
    // back did then.
    this.restoredHidden = wasHidden === true;

    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
    textBox?.setState({ hidden: this.restoredHidden });
  }

  override async didRevert(): Promise<ActionRevertResult> {
    this.engine.state({ textboxHidden: this.restoredHidden });
    return { advance: true, step: true };
  }
}

export default HideTextBox;
