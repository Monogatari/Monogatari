import type TextBox from './../components/text-box';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

export class ShowTextBox extends Action {
  static override id = 'Show::TextBox';

  static override matchString([show, type]: string[]): boolean {
    return show === 'show' && type === 'textbox';
  }

  // Whether the text box is hidden again once this statement is reverted
  restoredHidden = true;

  override async apply(): Promise<void> {
    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
    textBox?.setState({ hidden: false });
  }

  override async didApply(): Promise<ActionApplyResult> {
    // Whether it was hidden before, so going back restores exactly that
    this.engine.history('textbox').push(this.engine.state('textboxHidden') === true);
    this.engine.state({ textboxHidden: false });
    return { advance: true };
  }

  override async revert(): Promise<void> {
    const wasHidden = this.engine.history('textbox').pop();

    // A save from before 2.9.0 has no entry: hide the text box, as going
    // back did then.
    this.restoredHidden = wasHidden !== false;

    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBox | undefined;
    textBox?.setState({ hidden: this.restoredHidden });
  }

  override async didRevert(): Promise<ActionRevertResult> {
    this.engine.state({ textboxHidden: this.restoredHidden });
    return { advance: true, step: true };
  }
}

export default ShowTextBox;
