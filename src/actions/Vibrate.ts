import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { FancyError } from './../lib/FancyError';

export class Vibrate extends Action {
  static override id = 'Vibrate';

  static override matchString([action]: string[]): boolean {
    return action === 'vibrate';
  }

  // The vibration pattern, in milliseconds. A word that isn't a number
  // counts as 0, and is reported in willApply().
  time: number[] | undefined;

  invalidTimes: string[];

  constructor([action, ...time]: string[]) {
    super();

    this.time = [];
    this.invalidTimes = [];

    for (const value of time) {
      if (isNaN(Number(value))) {
        this.invalidTimes.push(value);
        this.time.push(0);
      } else {
        this.time.push(parseInt(value));
      }
    }
  }

  override async willApply(): Promise<void> {
    // Reported here rather than in the constructor, where the statement isn't
    // known yet, so the dialog names it and going back doesn't show it again.
    for (const time of this.invalidTimes) {
      FancyError.show('action:vibrate:invalid_time', {
        time,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
    }
  }

  override async apply(): Promise<void> {
    // Browsers without the Vibration API (Firefox, Safari) skip the
    // statement, and the game goes on.
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      console.warn('Vibration is not supported in this platform.');
      return;
    }

    navigator.vibrate(0);
    navigator.vibrate(this.time ?? []);
  }

  override async didApply(): Promise<ActionApplyResult> {
    return { advance: true };
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default Vibrate;
