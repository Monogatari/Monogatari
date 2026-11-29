import { Util } from '@aegis-framework/artemis';

import { FancyError } from '../lib/FancyError';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

export class ReversibleFunction extends Action {
  static override id = 'Function';

  static override matchObject({ Function: fn }: any): boolean {
    return typeof fn !== 'undefined';
  }

  statement: any;
  shouldContinue: boolean;
  revertFunction: unknown;

  constructor({ Function: fn }: any) {
    super();
    this.statement = fn;
    this.shouldContinue = true;

    // @Compatibility [<= v2.0.0-beta.15]
    // To make everything more standardized, we decided to change the
    // 'Reverse' key to 'Revert' which actually follows the language being
    // used in other actions and parts of Monogatari. The statement itself
    // is left as the script wrote it.
    if (typeof fn.Revert !== 'function' && typeof fn.Reverse === 'function') {
      this.revertFunction = fn.Reverse;
    } else {
      this.revertFunction = fn.Revert;
    }
  }

  override async apply(): Promise<void> {
    // The function will be run asynchronously (No matter if its code isn't)
    // if the function returns false, the next statement will not be run
    // automatically and the game will wait for user interaction or some other
    // code inside the function to keep going. Any other returnValue will
    // allow the game to keep going right away.
    try {
      const returnValue = await Util.callAsync(this.statement.Apply, this.engine);

      if (returnValue === false) {
        this.shouldContinue = false;
      }
    } catch (e: any) {
      const context: Record<string, unknown> = {
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      };

      if (typeof e === 'object') {
        context['Error Message'] = e.message;
        context['File Name'] = e.fileName;
        context['Line Number'] = e.lineNumber;
      } else if (typeof e === 'string') {
        context['Error Message'] = e;
      }

      FancyError.show('action:function:apply_error', context);
    }
  }

  override async didApply(): Promise<ActionApplyResult> {
    return { advance: this.shouldContinue };
  }

  override async revert(): Promise<void> {
    // The function will be run asynchronously (No matter if its code isn't)
    // if the function returns false, the previous statement will not be run
    // automatically and the game will wait for user interaction or some other
    // code inside the function to keep going. Any other returnValue will
    // allow the game to keep going right away.
    try {
      const returnValue = await Util.callAsync(this.revertFunction as (...args: unknown[]) => unknown, this.engine);

      if (returnValue === false) {
        this.shouldContinue = false;
      }
    } catch (e: any) {
      const context: Record<string, unknown> = {
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      };

      if (typeof e === 'object') {
        context['Error Message'] = e.message;
        context['File Name'] = e.fileName;
        context['Line Number'] = e.lineNumber;
      } else if (typeof e === 'string') {
        context['Error Message'] = e;
      }

      FancyError.show('action:function:revert_error', context);
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: this.shouldContinue, step: true };
  }
}

export default ReversibleFunction;
