import { $_, Util } from '@aegis-framework/artemis';

// TODO: We need to decouple these.
import type TypeWriterComponent from '../components/type-writer';
import type Action from '../lib/Action';
import { FancyError } from '../lib/FancyError';
import type { ActionInstance, FancyErrorProps, StaticAction } from '../lib/types';
import type { VisualNovelEngine } from '../lib/types/Monogatari';

// ============================================================================
// Failed Statements
// ============================================================================

/**
 * The positions ("label::step") whose statement failed the last time the game
 * ran it, per engine. Going back skips their revert: a statement that never
 * finished applying has nothing to undo, and its revert would fail or undo
 * something else.
 */
const FAILED_POSITIONS = new WeakMap<object, Set<string>>();

/**
 * The engines whose proceed () or rollback () is between its first check and
 * taking the engine lock.
 */
const FLOW_CHECKS_IN_PROGRESS = new WeakSet<object>();

const positionKey = (label: unknown, step: unknown): string => {
  return `${String(label)}::${String(step)}`;
};

const failedPositionsOf = (engine: VisualNovelEngine): Set<string> => {
  let positions = FAILED_POSITIONS.get(engine);

  if (typeof positions === 'undefined') {
    positions = new Set<string>();
    FAILED_POSITIONS.set(engine, positions);
  }

  return positions;
};

/**
 * How many of the debug module's error dialogs are open or waiting to open.
 * A run compares it with the count when it started: an action that showed
 * its own error before failing doesn't need a second, generic one.
 */
const pendingErrorDialogs = (): number => {
  const open = typeof document === 'undefined' ? 0 : document.querySelectorAll('[data-error]').length;

  return open + FancyError.queue.length;
};

const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const describeStatement = (statement: unknown): string => {
  if (typeof statement === 'string') {
    return `"${statement}"`;
  }

  if (typeof statement === 'function') {
    return 'A JavaScript function';
  }

  try {
    return JSON.stringify(statement) ?? String(statement);
  } catch {
    return String(statement);
  }
};

const describeError = (error: unknown): string => {
  // Not instanceof Error: an error from another realm (an iframe, a test) is
  // an Error of that realm.
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'No message was given.';
};

/**
 * Show the error for a statement that failed, unless something already showed
 * one while it ran (an action reports its own errors, like Jump for a label
 * that doesn't exist).
 */
const reportFailedStatement = (engine: VisualNovelEngine, { statement, action, phase, error, dialogsBefore }: { statement: unknown; action: string; phase: string; error: unknown; dialogsBefore: number }): void => {
  engine.debug.error(`The statement failed in ${phase}.`, error);

  if (pendingErrorDialogs() > dialogsBefore) {
    return;
  }

  FancyError.show('engine:run:statement_failed', {
    statement: `<code class='language-javascript'>${escapeHtml(describeStatement(statement))}</code>`,
    action,
    phase,
    errorMessage: escapeHtml(describeError(error)),
    label: String(engine.state('label')),
    step: Number(engine.state('step')),
  });
};

/**
 * Show that the game reached the end of a label that has no 'end' or 'jump'
 * statement to finish it.
 */
const reportLabelEnded = (engine: VisualNovelEngine): void => {
  const label = String(engine.state('label'));

  engine.debug.error(`The label "${label}" ran out of statements. It needs an 'end' or a 'jump' as its last statement.`);

  FancyError.show('engine:script:label_ended', {
    label,
    step: Number(engine.state('step')),
  });
};

// ============================================================================
// Async Assertion
// ============================================================================

// How many assertAsync() calls are running, and the value `block` had before
// the first of them started. A choice checks the Condition of every option at
// once, so the calls overlap, and only the last one to finish may put `block`
// back.
let runningAssertions = 0;
let blockBeforeAssertions: unknown = false;

/**
 * @static assertAsync - This function will run any function asynchronously
 * regardless of if the function to be run is async or not.
 *
 * @param {function} callable - The function to run
 * @param {Object} [self=null] - The reference to `this` in the function
 * @param {any[]} [args=null] - The arguments with which to call the function
 *
 * @returns {Promise} - Resolves if the function returned true and rejects if
 * the function returned false.
 */
export const assertAsync = (engine: VisualNovelEngine, callable: (...args: unknown[]) => unknown, self: unknown = null, args: unknown[] | null = null): Promise<void> => {
  if (runningAssertions === 0) {
    blockBeforeAssertions = engine.global('block');
  }

  runningAssertions += 1;

  engine.global('block', true);

  return new Promise<void>((resolve, reject) => {
    const result = callable.apply(self, args || []);

    // Check if the function returned a simple boolean
    // if the return value is true, the game will continue
    if (typeof result === 'boolean') {
      if (result) {
        resolve();
      } else {
        reject();
      }
    } else if (result !== null && typeof result === 'object') {
      // Check if the result was a promise
      if ('then' in result && typeof result.then === 'function') {
        (result as Promise<unknown>).then((value: unknown) => {
          if (typeof value === 'boolean') {
            if (value) {
              resolve();
            } else {
              reject();
            }
          } else {
            resolve();
          }
        }).catch(reject);
      } else {
        resolve();
      }
    } else {
      reject();
    }
  }).finally(() => {
    runningAssertions -= 1;

    if (runningAssertions === 0) {
      engine.global('block', blockBeforeAssertions);
    }
  });
};

// ============================================================================
// Step Navigation
// ============================================================================

/**
 * @static next - Advance to the next statement on the script
 *
 * @returns {void}
 */
export const next = (engine: VisualNovelEngine): Promise<void> => {
  const currentStep = engine.state('step') as number;
  const label = engine.label() as unknown[] | undefined;
  const step = currentStep + 1;

  if (!Array.isArray(label)) {
    engine.debug.error(`The label "${String(engine.state('label'))}" doesn't exist, so there is no statement to go on to.`);
    engine.global('_engine_block', false);

    return Promise.resolve();
  }

  // Past the last statement there is nothing to run. Stay on the last one, so
  // the game keeps showing it and the player can still go back.
  if (step >= label.length) {
    reportLabelEnded(engine);
    engine.global('_engine_block', false);

    return Promise.resolve();
  }

  // Advance 1 step
  engine.state({ step });

  return new Promise<void>((resolve) => {
    // Clear the Stack using a Time Out instead of calling the function
    // directly, preventing an Overflow
    setTimeout(() => {
      engine.run(label[step]).then(() => {
        engine.global('_engine_block', false);
        resolve();
      }).catch(() => {
        // run () showed the error. Release the lock so the player can go on
        // past the statement that failed, or go back.
        engine.global('_engine_block', false);
        resolve();
      });
    }, 0);
  });
};

/**
 * @static revert - Revert to the previous statement on the script
 *
 * @returns {void}
 */
export const previous = (engine: VisualNovelEngine): Promise<void> => {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      engine.revert().then(() => {
        engine.global('_engine_block', false);
        resolve();
      }).catch((e) => {
        engine.debug.log('Revert was prevented.\n', e);
        engine.global('_engine_block', false);

        // The game could not be reverted, either because an
        // action prevented it or because there are no statements
        // left to revert to. The player stays where they are, and the
        // current statement runs again.
        const currentStep = engine.state('step') as number;

        // At the first statement of a label there is no step before it to go
        // on from: run it again in place rather than moving on to the next.
        if (currentStep === 0) {
          const label = engine.label() as unknown[] | undefined;

          if (!Array.isArray(label) || label.length === 0) {
            resolve();

            return;
          }

          // run () reports its own failures
          engine.run(label[0]).catch(() => {}).finally(() => {
            resolve();
          });

          return;
        }

        engine.state({
          step: currentStep - 1,
        });

        engine.proceed({ userInitiated: false, skip: false, autoPlay: false }).then(() => {
          resolve();
        }).catch((reason) => {
          engine.debug.log('Proceed after the prevented revert was prevented too.\n', reason);
          resolve();
        });
      });
    }, 0);
  });
};

// ============================================================================
// Action Preparation
// ============================================================================

export function prepareAction(engine: VisualNovelEngine, statement: string, { cycle, extras }: { cycle: 'Application' | 'Revert'; extras?: Record<string, unknown> }): ActionInstance | null;
export function prepareAction(engine: VisualNovelEngine, statement: Record<string, unknown>, { cycle, extras }: { cycle: 'Application' | 'Revert'; extras?: Record<string, unknown> }): ActionInstance | null;
export function prepareAction(engine: VisualNovelEngine, statement: string | Record<string, unknown>, { cycle, extras }: { cycle: 'Application' | 'Revert'; extras?: Record<string, unknown> }): ActionInstance | null;

export function prepareAction(engine: VisualNovelEngine, statement: unknown, { cycle, extras }: { cycle: 'Application' | 'Revert'; extras?: Record<string, unknown> }): ActionInstance | null {
  let action;
  let interpolatedStatement: string[] | undefined;

  // Use the correct matching function (matchString or matchObject)
  // depending on the type of the current statement. If the statement
  // is a pure js function, it won't be reverted since we don't
  // know what to do to revert it.
  if (typeof statement === 'string') {
    interpolatedStatement = engine.replaceVariables(statement).split(' ');

    // Check if it matches using the matchString method
    action = engine.actions().find((a) => a.matchString(interpolatedStatement!));
  } else if (typeof statement === 'object' && statement !== null) {
    // Check if it matches using the matchObject method
    action = engine.actions().find((a) => a.matchObject(statement as Record<string, unknown>));
  }

  if (typeof action !== 'undefined') {
    // An action that shows the statement's text as HTML receives the values
    // of its variables escaped, so a player's name can't add markup. The
    // statement was matched with the values as they are, and every missing
    // variable was already reported then.
    if (typeof statement === 'string' && (action as { escapeInterpolatedValues?: boolean }).escapeInterpolatedValues === true) {
      interpolatedStatement = engine.replaceVariables(statement, { escapeValues: true, reportMissing: false }).split(' ');
    }

    // The base Action constructor reads these, so a constructor can already
    // use this._statement and this._cycle (to name the statement in an error,
    // or to stay quiet while it's being reverted).
    const preparing = action as unknown as { _preparing: { statement: unknown; cycle: 'Application' | 'Revert' } | undefined };

    preparing._preparing = { statement, cycle };

    let act: ActionInstance;

    try {
      act = new action(typeof statement === 'string' ? interpolatedStatement : statement);
    } finally {
      preparing._preparing = undefined;
    }

    // The original statement is set just in case the action needs
    // access to it. By this point, statement is known to be string | Record<string, unknown>
    // (functions are handled earlier and returned directly).
    act._setStatement(statement as string | Record<string, unknown>);

    // The current cycle is also set just in case the action needs to
    // know what cycle it's currently being performed.
    act._setCycle(cycle);

    // Monogatari is set as the context of the action so that it can
    // access all its functionalities
    act.setContext(engine);

    act.setExtras(extras || {});

    return act;
  }

  return null;
}

// ============================================================================
// Statement Execution
// ============================================================================

/**
 * @static revert - This is the function that allows to go back in the game
 * by reverting the statements played.
 *
 * @returns {Promise} - Whether the game was able to go back or not
 */
export const revert = async (engine: VisualNovelEngine, statement: unknown = null, shouldAdvance = true, shouldStepBack = true): Promise<{ advance: boolean; step: boolean } | void> => {
  const actions = engine.actions();
  const before: Promise<void>[] = actions.map((action) => action.beforeRevert({ advance: shouldAdvance, step: shouldStepBack }));

  await Promise.all(before);

  // Check if we have steps behind us to revert to. If there aren't, then
  // we can't revert since we are already at the first statement.
  let actionToRevert: unknown = null;
  const currentStep = engine.state('step') as number;
  const currentLabel = engine.state('label') as string;
  const label = engine.label() as unknown[];

  const answeredChoice = engine.state('answeredChoice') as { label: string; step: number } | null | undefined;

  // The step of the statement being reverted, when it's the one right before
  // the current one in this label.
  let revertedStep: number | null = null;

  // Where the game was, when going back from the first statement of a label
  // moved it to the statement that jumped there. A revert that can't go on
  // puts it back, so the game stays on the line it was showing.
  let movedFrom: { label: string; step: number } | null = null;

  if (statement !== null) {
    actionToRevert = statement;
  } else if (answeredChoice && answeredChoice.label === currentLabel && answeredChoice.step === currentStep) {
    // The option picked in a choice showed its Do (a line of dialog) without
    // leaving the choice's step: going back undoes the pick and shows the menu.
    actionToRevert = label[currentStep];
  } else if (currentStep >= 1) {
    actionToRevert = label[currentStep - 1];
    revertedStep = currentStep - 1;
  } else {
    const jumpHistory = engine.history('jump') as Array<{ destination: { label: string; step: number }; source: { label: string; step: number } }>;

    const jump = [...jumpHistory].reverse().find((o) => {
      return o.destination.label === currentLabel && o.destination.step === 0;
    });

    if (typeof jump !== 'undefined') {
      movedFrom = { label: currentLabel, step: currentStep };

      engine.state({
        label: jump.source.label,
        step: jump.source.step,
      });
      const newLabel = engine.label() as unknown[];
      const newStep = engine.state('step') as number;
      actionToRevert = newLabel[newStep];
      engine.debug.debug('Will revert to previous label.');
    } else {
      engine.debug.debug('Will not revert since this is the beginning of the game.');
    }
  }

  // Don't allow null as a valid statement
  if (actionToRevert === null || typeof actionToRevert === 'undefined') {
    if (movedFrom !== null) {
      engine.state(movedFrom);
    }

    // Clear the Stack using a Time Out instead of calling
    // the function directly, preventing an Overflow
    const labelArray = engine.label() as unknown[];
    const step = engine.state('step') as number;

    setTimeout(() => {
      // run () reports its own failures
      engine.run(labelArray[step]).catch(() => {});
    }, 0);

    engine.debug.groupEnd();

    return Promise.resolve();
  }

  // If the statement is a pure js function, it won't be reverted since we don't
  // know what to do to revert it.
  if (typeof actionToRevert === 'function') {
    if (movedFrom !== null) {
      engine.state(movedFrom);
    }

    return Promise.reject();
  }

  // A statement that failed when it ran never finished applying: there is
  // nothing to undo. Step over it and go on reverting the one before it.
  if (revertedStep !== null && failedPositionsOf(engine).has(positionKey(currentLabel, revertedStep))) {
    const jumpHistory = engine.history('jump') as Array<{ destination: { label: string; step: number } }>;
    const cameFromAnotherLabel = jumpHistory.some((jump) => jump.destination.label === currentLabel && jump.destination.step === 0);

    // A failed first statement of the game has nothing before it to go back to
    if (revertedStep === 0 && !cameFromAnotherLabel) {
      engine.debug.debug('Will not revert past a failed statement at the beginning of the game.');

      return;
    }

    engine.debug.debug('Stepping over a statement that failed', actionToRevert);
    failedPositionsOf(engine).delete(positionKey(currentLabel, revertedStep));

    await Promise.all(actions.map((action) => action.afterRevert({ advance: true, step: true })));

    if (shouldStepBack === true) {
      engine.state({
        step: revertedStep,
      });
    }

    if (shouldAdvance === true) {
      setTimeout(() => {
        void engine.revert();
      }, 0);
    }

    return { advance: true, step: true };
  }

  const action = prepareAction(engine, actionToRevert as string | Record<string, unknown>, { cycle: 'Revert' });

  if (action === null) {
    return Promise.reject('The action did not match any of the ones registered.');
  }

  engine.debug.debug('Reverting Action', actionToRevert);

  engine.debug.groupCollapsed(`Revert Cycle [${(action.constructor as StaticAction).id}]`);

  engine.trigger('willRevertAction', { action });

  // Run the willRevert method of the action first. This method
  // is usually used to tell whether an action can be reverted
  // or not.
  return (action as Action).willRevert().then(() => {
    engine.debug.debug('Action Will Revert');

    // If it can be reverted, then run the revert method
    return action.revert().then(() => {
      engine.debug.debug('Action Reverting');

      // If the reversion was successful, run the didRevert
      // function. The action will return a boolean (shouldContinue)
      // specifying if the game should go ahead and revert
      // the previous statement as well or if it should
      // wait instead
      return action.didRevert().then(({ advance, step }: { advance: boolean; step: boolean }) => {
        engine.debug.debug('Action Did Revert');

        engine.trigger('didRevertAction', { action });

        const promises: Promise<void>[] = [];

        for (const act of engine.actions()) {
          promises.push(act.afterRevert({ advance, step }));
        }

        return Promise.all(promises).then(() => {
          // Since we reverted correctly, the step should
          // go back.
          const currentStep = engine.state('step') as number;

          if (step === true && shouldStepBack === true) {
            engine.state({
              step: currentStep - 1,
            });
          }

          // Revert the previous statement if the action
          // told us to.
          if (advance === true && shouldAdvance === true) {
            // Clear the Stack using a Time Out instead
            // of calling the function directly, preventing
            // an Overflow
            setTimeout(() => {
              engine.revert();
            }, 0);
          }

          engine.debug.groupEnd();
          return Promise.resolve({ advance, step });
        });
      });
    });
  }).catch((e: unknown) => {
    if (typeof e === 'object' || typeof e === 'string') {
      console.error(e);
    }

    // The statement couldn't be reverted, so the game stays where it was,
    // even when going back across a jump had moved it to the jump's source.
    if (engine.state('label') !== currentLabel || engine.state('step') !== currentStep) {
      engine.state({
        label: currentLabel,
        step: currentStep,
      });
    }

    // Clear the Stack using a Time Out instead of calling
    // the function directly, preventing an Overflow
    const labelArray = engine.label() as unknown[];
    const step = engine.state('step') as number;

    setTimeout(() => {
      // run () reports its own failures
      engine.run(labelArray[step]).catch(() => {});
    }, 0);

    engine.debug.groupEnd();

    return Promise.resolve();
  });
};

/**
 * @static run - Run a specified statement.
 *
 * @param {string|Object|function} statement - The Monogatari statement to run
 * @param {boolean} advance - Whether the game should advance or wait for user
 * interaction. This parameter is mainly used to prevent the game from advancing
 * when loading the game or performing some actions and we don't want them to
 * affect the game flow.
 *
 * @returns {Promise} - Resolves if the statement was run correctly or rejects
 * if it couldn't be run correctly.
 */
export const run = async (engine: VisualNovelEngine, statement: unknown, shouldAdvance = true): Promise<{ advance: boolean }> => {
  // Capture current position at the start to detect if another advance happened
  // during async operations (e.g., user click during Notification's willApply)
  const initialStep = engine.state('step') as number;
  const initialLabel = engine.state('label') as string;

  // Errors already open or waiting, so a failure only gets the generic dialog
  // when nothing else reported it.
  const dialogsBefore = pendingErrorDialogs();

  // Whether this is the statement at the current position (and not, say, a
  // choice's Do or a sub-action), so its failure is remembered for rollback.
  const currentLabelStatements = engine.label() as unknown[] | undefined;
  const isCurrentStatement = Array.isArray(currentLabelStatements) && currentLabelStatements[initialStep] === statement;
  const position = positionKey(initialLabel, initialStep);

  const succeeded = (): void => {
    if (isCurrentStatement) {
      failedPositionsOf(engine).delete(position);
    }
  };

  const failed = (): void => {
    if (isCurrentStatement) {
      failedPositionsOf(engine).add(position);
    }
  };

  const actions = engine.actions();
  const before: Promise<void>[] = actions.map((action) => action.beforeRun({ advance: shouldAdvance }));

  await Promise.all(before);

  // Don't allow null as a valid statement
  if (statement === null) {
    engine.debug.trace();
    engine.debug.groupEnd();

    const error = new Error('Statement was null.');

    reportFailedStatement(engine, { statement, action: 'None', phase: 'run ()', error, dialogsBefore });
    failed();

    throw error;
  }

  // No statement at all
  if (typeof statement === 'undefined') {
    const error = new Error('There is no statement to run.');

    if (isCurrentStatement) {
      // The label has no statement at this step (an empty label, or past its end)
      if (pendingErrorDialogs() === dialogsBefore) {
        reportLabelEnded(engine);
      }
    } else {
      // Something asked to run a statement it doesn't have
      reportFailedStatement(engine, { statement, action: 'None', phase: 'run ()', error, dialogsBefore });
    }

    failed();

    throw error;
  }

  engine.debug.debug('Preparing Action', statement);

  if (typeof statement === 'function') {
    engine.debug.groupCollapsed('Run Cycle [JS Function]');

    // Block the game while the function is being run
    engine.global('block', true);

    // Run the function asynchronously and after it has run, unblock
    // the game so it can continue.
    try {
      const returnValue = await Util.callAsync(statement as (...args: unknown[]) => unknown, engine);

      engine.global('block', false);

      engine.debug.groupEnd();

      succeeded();

      if (shouldAdvance && returnValue !== false) {
        // Only advance if we're still on the same step - another action might have
        // already advanced the game (e.g., user clicked during async function)
        const currentStep = engine.state('step') as number;
        const currentLabel = engine.state('label') as string;

        if (currentStep === initialStep && currentLabel === initialLabel) {
          // TODO: Do we need to return here? We don't do it in the other run methods.
          return engine.next().then(() => ({ advance: true }));
        } else {
          engine.debug.debug('Skipping auto-advance: game already advanced by another action');
        }
      }

      return Promise.resolve({ advance: false });
    } catch (e: unknown) {
      // The function didn't finish: unblock the game so the player can go on.
      engine.global('block', false);

      failed();

      const error: FancyErrorProps = {
        'Label': String(engine.state('label')),
        'Step': Number(engine.state('step')),
        'Help': {
          '_': 'Check the code for your function, there may be additional information in the console.',
        },
      };

      if (e && typeof e === 'object' && 'message' in e) {
        const err = e as Error & { fileName?: string; lineNumber?: number };
        error['Error Message'] = err.message;

        if (err.fileName) {
          error['File Name'] = err.fileName;
        }

        if (err.lineNumber) {
          error['Line Number'] = err.lineNumber;
        }
      } else if (typeof e === 'string') {
        error['Error Message'] = e;
      }

      engine.debug.error('The function statement failed.', e);

      FancyError.show('engine:run:function_error', {
        label: String(engine.state('label')),
        step: Number(engine.state('step')),
        ...error,
      });

      engine.debug.trace();
      engine.debug.groupEnd();

      return { advance: false };
    }
  }

  let action: Action | null;

  try {
    action = prepareAction(engine, statement as string | Record<string, unknown>, { cycle: 'Application' });
  } catch (e) {
    // The action's constructor threw.
    reportFailedStatement(engine, { statement, action: 'Unknown', phase: 'its constructor', error: e, dialogsBefore });
    failed();

    throw e;
  }

  if (action === null) {
    // A string always matches (Dialog takes any), so only an object can get
    // here with a statement.
    if (pendingErrorDialogs() === dialogsBefore) {
      FancyError.show('engine:run:no_action', {
        statement: `<code class='language-javascript'>${escapeHtml(describeStatement(statement))}</code>`,
        availableActions: engine.actions().map((registered) => registered.id).join(', '),
        label: String(engine.state('label')),
        step: Number(engine.state('step')),
      });
    }

    failed();

    throw new Error('The action did not match any of the ones registered.');
  }

  const actionId = (action.constructor as StaticAction).id;

  engine.debug.groupCollapsed(`Run Cycle [${actionId}]`);

  engine.trigger('willRunAction', { action });

  try {
    engine.debug.debug('Action Will Apply');
    await action.willApply();
  } catch (e) {
    engine.debug.debug(`Will Apply Failed.\nReason: ${e}`);
    engine.debug.trace();
    engine.debug.groupEnd();
    reportFailedStatement(engine, { statement, action: actionId, phase: 'willApply ()', error: e, dialogsBefore });
    failed();
    throw e;
  }

  try {
    engine.debug.debug('Action Applying');
    await action.apply();
  } catch (e) {
    engine.debug.debug(`Apply Failed.\nReason: ${e}`);
    engine.debug.trace();
    engine.debug.groupEnd();
    reportFailedStatement(engine, { statement, action: actionId, phase: 'apply ()', error: e, dialogsBefore });
    failed();
    throw e;
  }

  // If everything has been run correctly, then run the didApply method.
  // The action will return a boolean (advance) specifying if the game should
  // run the next statement right away or if it should wait instead.
  let advance: boolean | undefined;

  try {
    const result = await action.didApply();

    // A didApply () that returns nothing waits for the player.
    if (result === null || typeof result !== 'object') {
      engine.debug.warn(`The didApply () of the ${actionId} action returned nothing. It should return { advance: true } or { advance: false }; the game waits for the player.`);
    } else {
      advance = result.advance;
    }

    engine.debug.debug('Action Did Apply');
    engine.trigger('didRunAction', { action });

    const promises: Promise<void>[] = actions.map((action) => action.afterRun({ advance: advance === true }));

    await Promise.all(promises);
  } catch (e) {
    engine.debug.debug(`Did Apply Failed.\nReason: ${e}`);
    engine.debug.trace();
    engine.debug.groupEnd();
    reportFailedStatement(engine, { statement, action: actionId, phase: 'didApply ()', error: e, dialogsBefore });
    failed();
    throw e;
  }

  succeeded();

  if (advance === true && shouldAdvance === true) {
    // Only advance if we're still on the same step - another action might have
    // already advanced the game (e.g., user clicked during async willApply)
    const currentStep = engine.state('step') as number;
    const currentLabel = engine.state('label') as string;

    if (currentStep === initialStep && currentLabel === initialLabel) {
      engine.debug.debug('Next action will be run right away');
      await engine.next();
    } else {
      engine.debug.debug('Skipping auto-advance: game already advanced by another action');
    }
  }

  engine.debug.groupEnd();

  return { advance: advance === true };
};

// ============================================================================
// High-Level Flow Control
// ============================================================================

/**
 * @static shouldProceed - Check if the game can proceed
 *
 * @returns {Promise} - Resolves if the game can proceed or reject if it
 * can't proceed right now.
 */
export const shouldProceed = (engine: VisualNovelEngine, { userInitiated = false, skip = false, autoPlay = false }): Promise<unknown[]> => {
  // TODO: This should be removed
  const deprecatedBlocks = engine.global('block') || engine.global('_executing_sub_action');

  // Check if the game is visible, if it's not, then it probably is not
  // playing or is looking at some menu and thus the game should not
  // proceed. The game will not proceed if it's blocked or if the distraction
  // free mode is enabled.
  if (!$_('.modal').isVisible()
    && !engine.global('distraction_free')
    && !deprecatedBlocks
    && !engine.global('_engine_block')) {
    const promises = [];

    engine.debug.groupCollapsed('shouldProceed Check');

    try {
      engine.debug.debug('Checking Actions');

      // Check action by action if they will allow the game to proceed
      for (const action of engine.actions()) {
        promises.push(action.shouldProceed({ userInitiated, skip, autoPlay }).then(() => {
          engine.debug.debug(`OK ${action.id}`);
        }).catch((e) => {
          engine.debug.debug(`FAIL ${action.id}\nReason: ${e}`);
          return Promise.reject(e);
        }));
      }

      engine.debug.debug('Checking Components');

      // Check component by component if they will allow the game to proceed
      for (const component of engine.components()) {
        promises.push(component.shouldProceed({ userInitiated, skip, autoPlay }).then(() => {
          engine.debug.debug(`OK ${component.tag}`);
        }).catch((e) => {
          engine.debug.debug(`FAIL ${component.tag}\nReason: ${e}`);
          return Promise.reject(e);
        }));
      }
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      FancyError.show('engine:lifecycle:should_proceed_error', {
        errorMessage: errorMessage,
      });
    }

    engine.debug.debug('Checking Extra Conditions');

    return Promise.all(promises).then((...args) => {
      engine.debug.groupEnd();
      return Promise.resolve(...args);
    }).catch((e) => {
      engine.debug.groupEnd();
      return Promise.reject(e);
    });
  } else {
    engine.debug.debug({
      'Block': engine.global('block'),
      'Distraction Free': engine.global('distraction_free'),
      'Engine Block': engine.global('_engine_block'),
      'Executing Sub Action': engine.global('_executing_sub_action'),
      'Modal Visible': $_('.modal').isVisible(),
    });

    return Promise.reject('Extra condition check failed.');
  }
};

export const willProceed = (engine: VisualNovelEngine): Promise<unknown[]> => {
  engine.debug.groupCollapsed('Can proceed check passed, game will proceed.');

  const actions = engine.actions();
  const components = engine.components();

  const promises = [];

  try {
    // Check action by action if they will allow the game to proceed
    for (const action of actions) {
      promises.push(action.willProceed().then(() => {
        engine.debug.debug(`OK ${action.id}`);
      }).catch((e) => {
        engine.debug.debug(`FAIL ${action.id}\nReason: ${e}`);
        return Promise.reject(e);
      }));
    }

    // Check component by component if they will allow the game to proceed
    for (const component of components) {
      promises.push(component.willProceed().then(() => {
        engine.debug.debug(`OK ${component.tag}`);
      }).catch((e) => {
        engine.debug.debug(`FAIL ${component.tag}\nReason: ${e}`);
        return Promise.reject(e);
      }));
    }
  } catch (e) {
    console.error(e);

    const errorMessage = e instanceof Error ? e.message : String(e);

    FancyError.show('engine:lifecycle:will_proceed_error', {
      errorMessage: errorMessage,
    });
  }

  return Promise.all(promises).then((...args) => {
    engine.debug.groupEnd();
    return Promise.resolve(...args);
  }).catch((e) => {
    engine.debug.groupEnd();
    return Promise.reject(e);
  });
};

/**
 * @static shouldRollback - Check if the game can revert
 *
 * @returns {Promise} - Resolves if the game can be reverted or reject if it
 * can't be reverted right now.
 */
export const shouldRollback = (engine: VisualNovelEngine): Promise<unknown[]> => {
  // Check if the game is visible, if it's not, then it probably is not
  // playing or is looking at some menu and thus the game should not
  // revert. The game will not revert if it's blocked or if the distraction
  // free mode is enabled.
  if (!engine.global('distraction_free')
    && !engine.global('block')
    && (!engine.global('_engine_block') || engine.global('_executing_sub_action'))) {
    const promises = [];

    engine.debug.groupCollapsed('shouldRollback Check');

    try {
      // Check action by action if they will allow the game to revert
      for (const action of engine.actions()) {
        promises.push(action.shouldRollback().then(() => {
          engine.debug.debug(`OK ${action.id}`);
        }).catch((e) => {
          engine.debug.debug(`FAIL ${action.id}\nReason: ${e}`);
          return Promise.reject(e);
        }));
      }

      // Check component by component if they will allow the game to revert
      for (const component of engine.components()) {
        promises.push(component.shouldRollback().then(() => {
          engine.debug.debug(`OK ${component.tag}`);
        }).catch((e) => {
          engine.debug.debug(`FAIL ${component.tag}\nReason: ${e}`);
          return Promise.reject(e);
        }));
      }
    } catch (e) {
      console.error(e);

      const errorMessage = e instanceof Error ? e.message : String(e);

      FancyError.show('engine:lifecycle:should_rollback_error', {
        errorMessage: errorMessage,
      });
    }

    return Promise.all(promises).then((...args) => {
      engine.debug.groupEnd();
      return Promise.resolve(...args);
    }).catch((e) => {
      engine.debug.groupEnd();
      return Promise.reject(e);
    });
  } else {
    return Promise.reject('Extra condition check failed.');
  }
};

export const willRollback = (engine: VisualNovelEngine): Promise<unknown[]> => {
  const promises = [];

  engine.debug.groupCollapsed('Should Rollback Check passed, game will roll back.');

  try {
    // Check action by action if they will allow the game to revert
    for (const action of engine.actions()) {
      promises.push(action.willRollback().then(() => {
        engine.debug.debug(`OK ${action.id}`);
      }).catch((e) => {
        engine.debug.debug(`FAIL ${action.id}\nReason: ${e}`);
        return Promise.reject(e);
      }));
    }

    // Check component by component if they will allow the game to revert
    for (const component of engine.components()) {
      promises.push(component.willRollback().then(() => {
        engine.debug.debug(`OK ${component.tag}`);
      }).catch((e) => {
        engine.debug.debug(`FAIL ${component.tag}\nReason: ${e}`);
        return Promise.reject(e);
      }));
    }
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : String(e);
    FancyError.show('engine:lifecycle:will_rollback_error', {
      errorMessage: errorMessage,
    });
  }

  return Promise.all(promises).then((...args) => {
    engine.debug.groupEnd();
    return Promise.resolve(...args);
  }).catch((e) => {
    engine.debug.groupEnd();
    return Promise.reject(e);
  });
};

export const proceed = async (engine: VisualNovelEngine, { userInitiated = false, skip = false, autoPlay = false } = {}): Promise<void> => {
  // The checks are asynchronous: a second proceed in the same tick (a double
  // click, a key and a click) would pass them too, and both would advance.
  // The first one holds the game until it has taken the engine lock.
  if (FLOW_CHECKS_IN_PROGRESS.has(engine)) {
    throw new Error('Another proceed or rollback is being checked.');
  }

  FLOW_CHECKS_IN_PROGRESS.add(engine);

  const label = engine.state('label');
  const step = engine.state('step');

  try {
    await shouldProceed(engine, { userInitiated, skip, autoPlay });

    // The checks are asynchronous. If the game moved on while they ran,
    // going on from where it is now would skip what it just showed, a menu
    // included, before the player saw it.
    if (engine.state('label') !== label || engine.state('step') !== step) {
      throw new Error('The game moved on while the proceed was being checked.');
    }

    engine.global('_engine_block', true);
  } finally {
    FLOW_CHECKS_IN_PROGRESS.delete(engine);
  }

  try {
    await willProceed(engine);
  } catch (e) {
    // Nothing moved: release the lock, or every later click is refused.
    engine.global('_engine_block', false);

    FancyError.show('engine:lifecycle:will_proceed_error', {
      errorMessage: escapeHtml(describeError(e)),
    });

    throw e;
  }

  await engine.next();
};

export const rollback = async (engine: VisualNovelEngine): Promise<void> => {
  const allowRollback = engine.setting('AllowRollback') === true;

  if (!allowRollback) {
    return;
  }

  const stateObj = engine.state() as { step: number; label: string };

  if (stateObj.step === 0) {
    const jumpHistory = engine.history('jump') as { destination: { label: string; step: number } }[];

    const jump = [...jumpHistory].reverse().find((o) => {
      return o.destination.label === stateObj.label && o.destination.step === 0;
    });

    if (typeof jump === 'undefined') {
      engine.debug.debug('Will not attempt rollback since this is the beginning of the game.');
      return;
    }
  }

  if (FLOW_CHECKS_IN_PROGRESS.has(engine)) {
    throw new Error('Another proceed or rollback is being checked.');
  }

  FLOW_CHECKS_IN_PROGRESS.add(engine);

  try {
    await shouldRollback(engine);

    engine.global('_engine_block', true);
  } finally {
    FLOW_CHECKS_IN_PROGRESS.delete(engine);
  }

  try {
    await willRollback(engine);
  } catch (e) {
    engine.global('_engine_block', false);

    FancyError.show('engine:lifecycle:will_rollback_error', {
      errorMessage: escapeHtml(describeError(e)),
    });

    throw e;
  }

  await engine.previous();
};

// ============================================================================
// Proceed/Rollback Checks
// ============================================================================

// ============================================================================
// Typing Control
// ============================================================================

/**
 * @static stopTyping - Stop the typing effect.
 *
 * @param component - A TypeWriter component instance
 * @returns {void}
 */
export const stopTyping = (engine: VisualNovelEngine, component: TypeWriterComponent): void => {
  // Main differences between instant text & speed text:
  //    Instant Text:
  //      -- Appear instantly, keeping the line's effects; markers not reached don't run.
  //    Speed Text:
  //      -- Appear gradually at the fastest speed while keeping all non-node formatting.
  //      -- Setting min-speed to -1 or lower results in the benefits of speed text and instant text.
  const instant = engine.setting('InstantText') as boolean;

  // TypeWriter.finish() handles setting finished_typing and triggering events
  component.finish(instant);
};

// ============================================================================
// Rollback Checks
// ============================================================================
