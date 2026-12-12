import { Util } from '@aegis-framework/artemis';

import Action from '../lib/Action';
import { FancyError } from '../lib/FancyError';
import { ActionApplyResult, ActionInstance, ActionRevertResult, ChoiceOutcomeItem } from '../lib/types';

// The keys of a Choice that are its own settings rather than options.
const CHOICE_SETTINGS = ['Dialog', 'Class', 'Timer'];

// What an option without a valid `Do` runs: the statement after the choice.
const FALLBACK_DO = 'next';

interface TextBoxElement extends HTMLElement {
  props?: { mode?: string };
  setProps?: (props: Record<string, unknown>) => void;
  content?: (name: string) => { html: (value?: string) => string; append: (element: HTMLElement) => void };
}

interface ChoiceOption {
  Text: string;
  Do?: unknown;
  Condition?: unknown;
  Clickable?: unknown;
  Class?: string;
  onChosen?: () => unknown;
  onRevert?: () => unknown;
  [key: string]: unknown;
}

/**
 * Whether a value can be an option's `Do`: a statement written as text.
 */
const isTextStatement = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim() !== '';
};

export class Choice extends Action {
  static override id = 'Choice';

  static override blocking = false;

  /**
   * How many menus have been shown. A pick holds the game (`blocking`) while
   * its `Do` runs, and lets go only if that `Do` didn't go on to show another
   * menu, which holds the game in turn.
   */
  static shown = 0;

  static override async setup(): Promise<void> {
    this.engine.globals({
      _CurrentChoice: [],
      _ChoiceTimer: [],
      _choice_pending_rollback: [],
      _choice_just_rolled_back: [],
    });

    this.engine.history('choice');
    this.engine.history('choiceOutcome');
    this.engine.state({ answeredChoice: null });
  }

  static override async bind(): Promise<void> {
    const engine = this.engine;

    // Bind the click event on data-do elements. This property is used for
    // every choice button.
    this.engine.on('click', '[data-choice]:not([disabled])', function(this: HTMLElement, event: Event) {
      engine.debug.debug('Registered Click on Choice Button');
      event.stopImmediatePropagation();
      event.stopPropagation();
      event.preventDefault();

      // Remove all the choices
      engine.element().find('choice-container').remove();

      const choice = this.dataset.choice;

      const currentChoice = (engine.global('_CurrentChoice') as unknown[]).pop() as { Choice: Record<string, ChoiceOption & { Timer?: unknown }> } | undefined;
      const current = currentChoice?.Choice;

      if (current && typeof current.Timer !== 'undefined') {
        const timer = (engine.global('_ChoiceTimer') as unknown[]).pop() as HTMLElement & { props?: { timer: ReturnType<typeof setTimeout> }; element?: () => { remove: () => void } } | undefined;
        (engine.global('_choice_pending_rollback') as boolean[]).pop();

        if (typeof timer !== 'undefined' && timer.props) {
          clearTimeout(timer.props.timer);

          if (timer.parentNode !== null && timer.element) {
            timer.element().remove();
          }
        }
      }

      const option = current && typeof choice === 'string' ? current[choice] : undefined;

      // The option's own `Do` is read from the statement, so it doesn't need
      // to survive being written into the button's data-do attribute. A button
      // the engine didn't build (no current choice) only has that attribute.
      const doStatement = typeof option !== 'undefined' ? option.Do : this.dataset.do;

      const label = engine.state('label') as string;
      const step = engine.state('step') as number;
      const shown = Choice.shown;

      // The game stays held (`blocking`) while the `Do` runs, and a `jump`
      // in it runs the label it goes to: a tap can't move the game on until
      // the `Do` reaches a statement that waits for the player.
      const release = () => {
        if (Choice.shown === shown) {
          Choice.blocking = false;
        }
      };

      // A menu on an NVL page: keep the page as it is now, so going back to
      // the menu can show it again whatever the `Do` adds to it or replaces
      // it with.
      const textBox = engine.element().find('[data-component="text-box"]').get(0) as TextBoxElement | undefined;
      const nvlPage: Partial<ChoiceOutcomeItem> = {};

      if (textBox?.props?.mode === 'nvl' && textBox.content) {
        nvlPage.page = textBox.content('dialog').html();
        nvlPage.nvlDepth = engine.history('nvl').length;
      }

      const run = async () => {
        if (typeof option !== 'undefined' && typeof option.onChosen === 'function') {
          await Util.callAsync(option.onChosen, engine);
        }

        // The pick is recorded even when its `Do` fails (a `jump` to a label
        // that doesn't exist): `onChosen` already ran and the menu is gone,
        // so going back must show the menu again and run `onRevert`.
        let failed = false;

        try {
          return await engine.run(isTextStatement(doStatement) ? doStatement : FALLBACK_DO);
        } catch (error) {
          failed = true;
          throw error;
        } finally {
          release();

          if (typeof choice === 'string') {
            engine.history('choice').push(choice);
            engine.history('choiceOutcome').push({ label, step, option: choice, ...nvlPage, ...(failed ? { failed } : {}) });

            // When the `Do` stayed on the choice's step (a line of dialog, or
            // one that failed), remember it: going back from there shows the
            // menu again, and a save made on it loads that line instead of
            // the menu.
            if (engine.state('label') === label && engine.state('step') === step) {
              engine.state({ answeredChoice: { label, step, option: choice } });
            }
          }
        }
      };

      run().catch((e) => {
        release();
        engine.debug.error(e);
      });
    });
  }

  static override async reset(): Promise<void> {
    const engine = this.engine;
    engine.globals({
      _CurrentChoice: [],
      _ChoiceTimer: [],

      _choice_pending_rollback: [],
      _choice_just_rolled_back: [],
    });

    engine.state({ answeredChoice: null });
  }

  static override async beforeRun(): Promise<void> {
    const answered = this.engine.state('answeredChoice') as ChoiceOutcomeItem | null | undefined;

    if (!answered) {
      return;
    }

    // Once the game runs a statement somewhere else, the answered choice's
    // `Do` is no longer what the player sees.
    if (answered.label !== this.engine.state('label') || answered.step !== this.engine.state('step')) {
      this.engine.state({ answeredChoice: null });
    }
  }

  static override async afterRevert(): Promise<void> {
    const engine = this.engine;

    // When a choice gets reverted, it pushes a `true` value to this global variable.
    // As soon as it gets reverted, this function is run and it pops the `true` out of
    // the array, meaning it was just reverted and the choice should be showing on screeen again.
    if (engine.global('_choice_just_rolled_back').pop()) {
      return;
    }

    // If the player reverts once more while the choice is being shown, then we'll reach this part
    // and we can clean up any variables we need to.
    if (engine.global('_choice_pending_rollback').pop()) {
      engine.global('_ChoiceTimer').pop();
    }
  }

  static override async shouldProceed(_options?: { userInitiated?: boolean; skip?: boolean; autoPlay?: boolean }): Promise<void> {
    if (Choice.blocking) {
      throw new Error('Choice is waiting for input');
    }
  }

  static override async willRollback(): Promise<void> {
    Choice.blocking = false;
  }

  static override matchObject(statement: any): boolean {
    return typeof statement.Choice !== 'undefined';
  }

  statement: any;
  result: ActionApplyResult; // Not strictly used as property but was in original
  skipped: boolean;
  outcome: ChoiceOutcomeItem | null;

  constructor(statement: any) {
    super();

    this.statement = statement.Choice;

    this.result = { advance: false };
    this.skipped = false;
    this.outcome = null;
  }

  /**
   * The options of this choice, keyed by their name, without its settings.
   */
  options(): Record<string, ChoiceOption> {
    const options: Record<string, ChoiceOption> = {};

    for (const key of Object.keys(this.statement)) {
      const option = this.statement[key];

      if (CHOICE_SETTINGS.indexOf(key) > -1 || typeof option !== 'object' || option === null) {
        continue;
      }

      options[key] = option;
    }

    return options;
  }

  /**
   * Whether the game is showing the `Do` of an option of this choice, picked
   * at the step the game is on now.
   */
  answeredHere(): ChoiceOutcomeItem | null {
    const answered = this.engine.state('answeredChoice') as ChoiceOutcomeItem | null | undefined;

    if (!answered || answered.option === null) {
      return null;
    }

    if (answered.label !== this.engine.state('label') || answered.step !== this.engine.state('step')) {
      return null;
    }

    if (typeof this.options()[answered.option] === 'undefined') {
      return null;
    }

    return answered;
  }

  /**
   * What happened the last time the game went through a choice, which is
   * this one when it's being reverted. Saves made before Monogatari 2.9.0
   * only recorded the option picked.
   */
  lastOutcome(): ChoiceOutcomeItem | null {
    const outcomes = this.engine.history('choiceOutcome') as ChoiceOutcomeItem[];

    if (outcomes.length > 0) {
      return outcomes[outcomes.length - 1];
    }

    const choices = this.engine.history('choice') as string[];

    if (choices.length > 0) {
      return {
        label: this.engine.state('label') as string,
        step: this.engine.state('step') as number,
        option: choices[choices.length - 1],
      };
    }

    return null;
  }

  override async apply({ updateLog = true, showDialog = true } = {}): Promise<void> {
    const answered = this.answeredHere();

    // A save made while the line an option's `Do` showed was on screen, or a
    // rollback that couldn't undo the pick: show that line again instead of
    // the menu, since the player already picked.
    if (answered !== null) {
      const option = this.options()[answered.option as string];

      Choice.blocking = false;

      await this.engine.run(isTextStatement(option.Do) ? option.Do : FALLBACK_DO, false);

      return;
    }

    if (this.engine.state('answeredChoice') !== null) {
      this.engine.state({ answeredChoice: null });
    }

    const promises: Promise<(ChoiceOption & { _key: string }) | undefined>[] = [];
    const options = this.options();

    // Go over all the options and keep the ones whose condition allows them
    // to show. The engine works on copies, so the script's own objects stay
    // as they were written.
    for (const key of Object.keys(options)) {
      const option = { ...options[key], _key: key };

      if (!isTextStatement(option.Do)) {
        FancyError.show('action:choice:invalid_do', {
          option: key,
          label: this.engine.state('label'),
          step: this.engine.state('step'),
        });
      }

      // Check if the current option has a condition to be shown
      if (typeof option.Condition !== 'undefined' && option.Condition !== '') {
        promises.push(
          new Promise((resolve) => {
            // First check if the condition is met before we add the button
            this.engine.assertAsync(option.Condition as (...args: unknown[]) => unknown, this.engine).then(() => {
              resolve(option);
            }).catch(() => {
              resolve(undefined);
            });
          }),
        );
      } else {
        promises.push(Promise.resolve(option));
      }
    }

    const choices = (await Promise.all(promises)).filter((c) => typeof c !== 'undefined');

    // With every option hidden, there is nothing to pick: the game goes on
    // with the statement after the choice instead of waiting forever.
    if (choices.length === 0) {
      FancyError.show('action:choice:no_options', {
        options: Object.keys(options),
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });

      this.skipped = true;

      return;
    }

    Choice.blocking = true;
    Choice.shown += 1;

    // Save a reference to the choice object globally. Since the choice buttons
    // are set a data-do property to know what the choice should do, it is
    // limited to a string and thus object or function actions would not be
    // able to be used in choices.
    this.engine.global('_CurrentChoice').push(this._statement);

    const element = document.createElement('choice-container');

    // Check if the choice object defined a list of class names
    const classes = typeof this.statement.Class === 'string' ? this.statement.Class.trim() : '';

    (element as any).setProps({
      choices,
      classes,
    });

    const dialog = this.statement.Dialog;
    const timer = this.statement.Timer;
    const textBox = this.engine.element().find('[data-component="text-box"]').get(0);

    if (typeof dialog === 'string' && showDialog) {
      // If there's a dialog, we'll wait until showing that up to show
      // the choices, in order to avoid showing the choices in an incorrect
      // format if the dialog was NVL or not
      const action = this.engine.prepareAction(dialog, { cycle: 'Application' }) as ActionInstance | null;

      if (action !== null) {
        await action.willApply();
        await action.apply({ updateLog });
        await action.didApply();
      }
    }

    const textBoxEl = textBox as HTMLElement & { props?: { mode: string }; content?: (name: string) => { append: (el: HTMLElement) => void } };

    if (textBoxEl?.props?.mode === 'nvl' && textBoxEl.content) {
      textBoxEl.content('text').append(element);
    } else {
      this.engine.element().find('[data-screen="game"]').append(element);
    }

    if (typeof timer === 'object') {
      const timer_display = document.createElement('timer-display');
      (timer_display as any).setProps(timer);
      this.engine.global('_ChoiceTimer').push(timer_display);
      this.engine.global('_choice_pending_rollback').push(true);
      this.engine.element().find('[data-screen="game"]').prepend(timer_display);
    }
  }

  override async didApply({ updateHistory = true } = {}): Promise<ActionApplyResult> {
    if (this.skipped && updateHistory) {
      (this.engine.history('choiceOutcome') as ChoiceOutcomeItem[]).push({
        label: this.engine.state('label') as string,
        step: this.engine.state('step') as number,
        option: null,
      });
    }

    return { advance: this.skipped };
  }

  override async willRevert(): Promise<void> {
    const outcome = this.lastOutcome();

    if (outcome === null) {
      return Promise.reject('Choice history was empty');
    }

    this.outcome = outcome;

    // The choice was passed over because every option was hidden.
    if (outcome.option === null) {
      return;
    }

    const option = this.options()[outcome.option];

    if (typeof option === 'undefined') {
      return Promise.reject('The choice history doesn\'t match this choice.');
    }

    // Check if the choice had an onChosen function with it's matching
    // onRevert functionality, or if no onChosen function was provided
    // which are the only cases where it can be reverted.
    const functionReversible = (typeof option.onRevert === 'function' && typeof option.onChosen === 'function') || typeof option.onChosen !== 'function';

    if (!functionReversible) {
      return Promise.reject('The choice taken is not reversible because it did not defined a `onRevert` function.');
    }
  }

  override async revert(): Promise<void> {
    const outcome = this.outcome as ChoiceOutcomeItem;

    if (outcome.option === null) {
      return;
    }

    const option = this.options()[outcome.option];

    // When the line the option's `Do` showed is still on screen, the game is
    // on the choice's own step, so undoing the `Do` must not step back.
    const inPlace = this.answeredHere() !== null;

    this.engine.state({ answeredChoice: null });

    // First, revert the action that was chosen, unless it failed and so
    // never did anything
    if (outcome.failed !== true) {
      await this.engine.revert(isTextStatement(option.Do) ? option.Do : FALLBACK_DO, false, !inPlace);
    }

    if (typeof option.onRevert === 'function') {
      await Util.callAsync(option.onRevert, this.engine);
    }

    // Clean up timer if it exists
    if (typeof this.statement.Timer === 'object' && this.statement.Timer !== null) {
      this.engine.global('_ChoiceTimer').pop();
    }

    // A menu that was on an NVL page goes back on that page, which already
    // holds the choice's Dialog line.
    const pageRestored = this.restorePage(outcome);

    // If there was a dialog, revert it first
    if (typeof this.statement.Dialog === 'string' && !pageRestored) {
      const dialogLog = this.engine.component('dialog-log') as { instances?: (callback: (instance: { pop: () => void }) => void) => void } | undefined;

      if (typeof dialogLog !== 'undefined' && dialogLog.instances) {
        dialogLog.instances((instance) => instance.pop());
      }
    }

    // Remove any existing choice container before re-applying
    this.engine.element().find('choice-container').remove();

    // Now re-apply the choice to show it again
    const action = this.engine.prepareAction(this._statement as unknown as string | Record<string, unknown>, { cycle: 'Application' }) as ActionInstance | null;

    if (action !== null) {
      await action.willApply();
      await (action as unknown as Choice).apply({ showDialog: !pageRestored });
      await action.didApply({ updateHistory: false, updateState: false });
    }
  }

  /**
   * Put back the NVL page the menu was shown on, and the NVL history as it
   * was then. Returns whether there was a page to put back.
   */
  restorePage(outcome: ChoiceOutcomeItem): boolean {
    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as TextBoxElement | undefined;

    if (typeof outcome.page !== 'string' || !textBox?.setProps || !textBox.content) {
      return false;
    }

    textBox.setProps({ mode: 'nvl' });
    textBox.content('dialog').html(outcome.page);

    const nvlHistory = this.engine.history('nvl') as string[];

    if (typeof outcome.nvlDepth === 'number' && nvlHistory.length > outcome.nvlDepth) {
      nvlHistory.splice(outcome.nvlDepth);
    }

    return true;
  }

  override async didRevert(): Promise<ActionRevertResult> {
    const outcome = this.outcome as ChoiceOutcomeItem;
    const outcomes = this.engine.history('choiceOutcome') as ChoiceOutcomeItem[];

    if (outcomes.length > 0) {
      outcomes.pop();
    }

    // A choice that was passed over showed nothing: going back over it goes
    // on to the statement before it, like going back over `next` does.
    if (outcome.option === null) {
      return { advance: true, step: true };
    }

    this.engine.global('_choice_just_rolled_back').push(true);
    this.engine.history('choice').pop();

    return { advance: false, step: false };
  }
}

export default Choice;
