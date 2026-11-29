import { Util } from '@aegis-framework/artemis';

import Action from '../lib/Action';
import { FancyError } from '../lib/FancyError';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';

// What a branch the Conditional doesn't have runs: the next statement.
const MISSING_BRANCH = 'next';

export class Conditional extends Action {
  static override id = 'Conditional';
  static override blocking = false;

  static override async setup(): Promise<void> {
    // In here we'll save up what branch was taken every time we execute a
    // conditional.
    this.engine.history('conditional');

    // Whether a conditional that was run is pending rollback on the next time
    // a revert is issued.
    this.engine.global('_conditional_pending_rollback', []);

    // Whether a conditional was just reverted
    this.engine.global('_conditional_just_rolled_back', []);
  }

  static override async reset(): Promise<void> {
    // Whether a conditional that was run is pending rollback on the next time
    // a revert is issued.
    this.engine.global('_conditional_pending_rollback', []);

    // Whether a conditional was just reverted
    this.engine.global('_conditional_just_rolled_back', []);
  }

  static override matchObject(statement: any): boolean {
    return typeof statement.Conditional !== 'undefined';
  }

  static override async shouldProceed(_options?: { userInitiated?: boolean; skip?: boolean; autoPlay?: boolean }): Promise<void> {
    if (Conditional.blocking) {
      throw new Error('Conditional is still running action');
    }
  }

  static override async willRollback(): Promise<void> {
    Conditional.blocking = false;
  }

  static override async afterRevert(): Promise<void> {
    // Prevent modifying the history if the action that was just reverted was
    // this conditional
    const justRolledBack = this.engine.global('_conditional_just_rolled_back');

    if (justRolledBack.pop()) {
      return Promise.resolve();
    }

    const pendingRollback = this.engine.global('_conditional_pending_rollback');

    while (pendingRollback.pop()) {
      const currentStatement = this.engine.label()[this.engine.state('step') as number] as { Conditional?: object } | undefined;

      if (typeof currentStatement !== 'undefined' && currentStatement !== null) {
        if (typeof currentStatement.Conditional === 'object') {
          this.engine.history('conditional').pop();
        }
      }
    }
  }

  static override async beforeRun(): Promise<void> {
    // const restoringState = this.engine.global ('_restoring_state');

    // if (!restoringState) {
    const pendingRollback = this.engine.global('_conditional_pending_rollback');
    pendingRollback.pop();

    // }
  }

  statement: any;
  branch: string;
  result: { advance: boolean; step: boolean };

  constructor(statement: any) {
    super();
    this.statement = statement.Conditional;
    this.branch = '';
    this.result = { advance: true, step: false };
  }

  /**
   * The statement a branch runs. A branch the Conditional doesn't have (no
   * `False` when the Condition returned false, for example) goes on to the
   * next statement, as a `'next'` branch would.
   */
  branchStatement(branch: string): unknown {
    const statement = this.statement[branch];

    if (typeof statement === 'undefined' || statement === null) {
      return MISSING_BRANCH;
    }

    return statement;
  }

  /**
   * Call the Condition and find the name of the branch it picked. Since the
   * function might use a Promise.reject () to return as false, a failure picks
   * the False branch.
   */
  async pickBranch(): Promise<string> {
    const availableBranches = Object.keys(this.statement).filter((b) => b !== 'Condition');

    let returnValue: unknown;

    try {
      returnValue = await Util.callAsync(this.statement.Condition, this.engine);
    } catch {
      return 'False';
    }

    if (typeof returnValue === 'number') {
      if (returnValue < 0) {
        FancyError.show('action:conditional:negative_value', {
          value: returnValue,
          availableBranches,
        });

        return 'False';
      }

      if (!Number.isInteger(returnValue)) {
        FancyError.show('action:conditional:non_integer_value', {
          value: returnValue,
          availableBranches,
        });

        return 'False';
      }

      returnValue = `${returnValue}`;
    }

    // Check if the function returned true so we run the True branch
    // of the conditional. If false is returned, we run the False
    // branch of the conditional and if a string is returned, we use
    // it as a key so we run the branch that has that key
    if (returnValue === true) {
      return 'True';
    }

    if (typeof returnValue === 'string') {
      if (typeof this.statement[returnValue] === 'undefined') {
        FancyError.show('action:conditional:branch_not_found', {
          branch: returnValue,
          availableBranches,
        });

        return 'False';
      }

      return returnValue;
    }

    return 'False';
  }

  override async apply(): Promise<void> {
    this.branch = await this.pickBranch();

    // Only the Condition decides the branch: an error in the branch it runs
    // is that statement's own, and doesn't run another branch.
    Conditional.blocking = true;

    try {
      const runResult = await this.engine.run(this.branchStatement(this.branch));
      this.result = { ...runResult, step: false };
    } finally {
      Conditional.blocking = false;
    }
  }

  override async didApply({ updateHistory = true } = {}): Promise<ActionApplyResult> {
    // const restoringState = this.engine.global ('_restoring_state');

    // if (!restoringState) {
    if (!this.result.advance) {
      const pendingRollback = this.engine.global('_conditional_pending_rollback') as boolean[];
      pendingRollback.push(true);
    }

    if (updateHistory) {
      (this.engine.history('conditional') as string[]).push(this.branch);
    }

    // }

    Conditional.blocking = false;

    return { advance: false };
  }

  override async willRevert(): Promise<void> {
    const conditionalHistory = this.engine.history('conditional') as string[];

    if (conditionalHistory.length > 0) {
      const conditional = conditionalHistory[conditionalHistory.length - 1];

      // A True or False branch the Conditional doesn't have went on to the
      // next statement, and is reverted the same way.
      if (typeof this.statement[conditional] !== 'undefined' || conditional === 'True' || conditional === 'False') {
        return;
      }
    }

    throw new Error('Conditional history was empty.');
  }

  override async revert(): Promise<void> {
    const conditionalHistory = this.engine.history('conditional') as string[];
    const conditional = conditionalHistory[conditionalHistory.length - 1];

    Conditional.blocking = true;

    const revertResult = await this.engine.revert(this.branchStatement(conditional));

    if (revertResult) {
      this.result = revertResult;
    }

    Conditional.blocking = false;
  }

  override async didRevert(): Promise<ActionRevertResult> {
    const pendingRollback = this.engine.global('_conditional_pending_rollback');
    const justRolledBack = this.engine.global('_conditional_just_rolled_back');

    pendingRollback.push(true);
    justRolledBack.push(true);

    return { advance: false, step: false };
  }
}

export default Conditional;
