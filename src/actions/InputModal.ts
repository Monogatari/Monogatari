import { Util } from '@aegis-framework/artemis';

import type TextInputComponent from './../components/text-input';
import type TimerDisplayComponent from './../components/timer-display';
import { FancyError } from '../lib/FancyError';
import { ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

export class InputModal extends Action {
  static override id = 'Input';
  static override blocking = false;

  static override async setup(): Promise<void> {
    this.engine.globals({
      _InputTimer: null,
      _input_just_rolled_back: false,
    });
  }

  static override async reset(): Promise<void> {
    this.engine.globals({
      _InputTimer: null,
      _input_just_rolled_back: false,
    });
  }

  static override async afterRevert(): Promise<void> {
    // When a choice gets reverted, it pushes a `true` value to this global variable.
    // As soon as it gets reverted, this function is run and it pops the `true` out of
    // the array, meaning it was just reverted and the choice should be showing on screeen again.
    if (this.engine.global('_input_just_rolled_back')) {
      this.engine.global('_input_just_rolled_back', false);
      return;
    }

    // If the player reverts once more while the choice is being shown, then we'll reach this part
    // and we can clean up any variables we need to.
    const timer = this.engine.global('_InputTimer');

    if (typeof timer !== 'undefined' && timer !== null) {
      if (timer.props?.timer) {
        clearTimeout(timer.props.timer);
      }

      if (timer.parentNode !== null && timer.element) {
        timer.element().remove();
      }

      this.engine.global('_InputTimer', null);
    }
  }

  static override async shouldProceed(_options?: { userInitiated?: boolean; skip?: boolean; autoPlay?: boolean }): Promise<void> {
    if (InputModal.blocking) {
      throw new Error('Waiting for user input');
    }
  }

  static override async willRollback(): Promise<void> {
    InputModal.blocking = false;
  }

  static override matchObject({ Input }: any): boolean {
    return typeof Input !== 'undefined';
  }

  statement: any;

  constructor({ Input }: any) {
    super();

    // The action works on a copy with the defaults filled in, so the
    // script's own object stays as it was written.
    this.statement = {
      ...Input,
      Validation: typeof Input.Validation === 'function' ? Input.Validation : () => true,
      Save: typeof Input.Save === 'function' ? Input.Save : () => true,
      Warning: typeof Input.Warning === 'string' ? Input.Warning : '',
      actionString: typeof Input.actionString === 'string' ? Input.actionString : 'OK',
      Class: typeof Input.Class === 'string' ? Input.Class : '',
      Default: ['string', 'number'].indexOf(typeof Input.Default) === -1 || Input.Default === '' ? null : Input.Default,
      Type: typeof Input.Type === 'string' ? Input.Type : 'text',
      Options: typeof Input.Options !== 'object' || Input.Options === null ? [] : Input.Options,
      Timer: typeof Input.Timer !== 'object' ? null : Input.Timer,
      Attributes: typeof Input.Attributes !== 'object' ? {} : Input.Attributes,
    };
  }

  /**
   * Run the game's Validation function and pass on what it returned. A
   * result that is neither true, false nor a Promise refuses the value
   * without telling the player why, so the developer gets a dialog.
   */
  validate(value: unknown): unknown {
    const result = (this.statement.Validation as (...args: unknown[]) => unknown).call(this.engine, value);
    const isPromise = result !== null && typeof result === 'object' && typeof (result as Promise<unknown>).then === 'function';

    if (typeof result !== 'boolean' && !isPromise) {
      FancyError.show('action:input:invalid_validation_result', {
        result: String(result),
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
    }

    return result;
  }

  override async apply(): Promise<void> {
    InputModal.blocking = true;

    const input = document.createElement('text-input') as TextInputComponent;

    const { Text, Warning, Save, actionString, Class, Type, Options, Default, Timer, Attributes } = this.statement;

    input.setProps({
      text: this.engine.replaceVariables(Text, { escapeValues: true }),
      type: Type,
      options: Options,
      default: Default,
      warning: Warning,
      onSubmit: Save,
      validate: (value: string | string[]) => this.validate(value) as boolean | Promise<boolean>,
      attributes: Attributes,
      actionString,
      callback: () => {
        const timer = this.engine.global('_InputTimer');

        if (typeof timer !== 'undefined' && timer !== null) {
          if (timer.props?.timer) {
            clearTimeout(timer.props.timer);
          }

          if (timer.parentNode !== null && timer.element) {
            timer.element().remove();
          }

          this.engine.global('_InputTimer', null);
        }

        InputModal.blocking = false;
        this.engine.proceed({ userInitiated: true, skip: false, autoPlay: false });
      },
      classes: Class.trim(),
    });

    if (Timer !== null) {
      const timer_display = document.createElement('timer-display') as TimerDisplayComponent;
      timer_display.setProps(Timer);
      this.engine.global('_InputTimer', timer_display);
      this.engine.element().find('[data-screen="game"]').prepend(timer_display);
    }

    this.engine.element().find('[data-screen="game"]').append(input);
  }

  override async willRevert(): Promise<void> {
    if (typeof this.statement.Revert === 'function') {
      return;
    }

    throw new Error('Input is missing a `Revert` function.');
  }

  override async revert(): Promise<void> {
    await Util.callAsync(this.statement.Revert, this.engine);
    return this.apply();
  }

  override async didRevert(): Promise<ActionRevertResult> {
    this.engine.global('_input_just_rolled_back', true);
    return { advance: false, step: true };
  }
}

export default InputModal;
