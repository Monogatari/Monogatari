import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { FancyError } from './../lib/FancyError';

export class Wait extends Action {
  static override id = 'Wait';

  static override blocking = false;

  static override matchString([action]: string[]): boolean {
    return action === 'wait';
  }

  static override async shouldProceed(_options?: { userInitiated?: boolean; skip?: boolean; autoPlay?: boolean }): Promise<void> {
    if (this.blocking) {
      throw new Error('Wait period has not ended');
    }
  }

  // TODO: Haven't decided if this is really necesary but sort of makes sense
  static override async willRollback(): Promise<void> {
    Wait.blocking = false;
  }

  // When null, we wait for the click instead of a specific amount of time
  time: number | null = null;

  // A time that isn't a number, reported in willApply()
  invalidTime: string | null = null;

  constructor([action, ...parts]: string[]) {
    super();

    // Extra spaces between the words leave empty parts: the time is the
    // first word after `wait`.
    const time = parts.find((part) => part !== '');

    if (typeof time === 'undefined') {
      this.time = null;
    } else if (isNaN(Number(time))) {
      this.time = null;
      this.invalidTime = time;
    } else {
      this.time = parseInt(time);
    }
  }

  override async willApply(): Promise<void> {
    // The game still waits for a click, as it did before this error existed,
    // so a released game without the debug module behaves the same.
    if (this.invalidTime !== null) {
      FancyError.show('action:wait:invalid_time', {
        time: this.invalidTime,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
    }
  }

  override async apply(): Promise<void> {
    if (typeof this.time !== 'number') {
      return;
    }

    return new Promise<void>((resolve) => {
      Wait.blocking = true;

      setTimeout(() => {
        Wait.blocking = false;
        resolve();
      }, this.time!);
    });
  }

  override async didApply(): Promise<ActionApplyResult> {
    return { advance: typeof this.time === 'number' };
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default Wait;
