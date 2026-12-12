import type { DOM } from '@aegis-framework/artemis';

import { FancyError } from '../lib/FancyError';
import { ActionApplyResult, ActionRevertResult, LabelHistoryItem } from '../lib/types';
import Action from './../lib/Action';

/**
 * How many jumps in a row, with no proceed or rollback between them, make an
 * endless loop. A label that jumps to itself (or two that jump to each other)
 * with nothing in between that waits for the player would run forever and
 * freeze the page.
 */
const MAX_JUMPS_WITHOUT_PLAYER = 1000;

export class Jump extends Action {
  static override id = 'Jump';

  /**
   * The jumps since the game last proceeded or rolled back.
   */
  static jumpsWithoutPlayer = 0;

  static override async setup(): Promise<void> {
    this.engine.history('label');
    this.engine.history('jump');
  }

  static override async bind(selector: string): Promise<void> {
    this.engine.registerListener('jump', {
      callback: (event: Event, element: DOM) => {
        // run () shows the error when the label doesn't exist
        this.engine.run(`jump ${element.data('jump')}`, false).catch(() => {});
      },
    });
  }

  static override matchString([action]: string[]): boolean {
    return action === 'jump';
  }

  static override async willProceed(): Promise<void> {
    Jump.jumpsWithoutPlayer = 0;
  }

  static override async willRollback(): Promise<void> {
    Jump.jumpsWithoutPlayer = 0;
  }

  static override async onStart(): Promise<void> {
    Jump.jumpsWithoutPlayer = 0;
  }

  static override async onLoad(): Promise<void> {
    Jump.jumpsWithoutPlayer = 0;
  }

  static override async reset(): Promise<void> {
    Jump.jumpsWithoutPlayer = 0;
  }

  label: string;

  constructor([action, label]: string[]) {
    super();
    this.label = label;
  }

  override async willApply(): Promise<void> {
    if (typeof this.engine.script(this.label) !== 'undefined') {
      Jump.jumpsWithoutPlayer += 1;

      if (Jump.jumpsWithoutPlayer > MAX_JUMPS_WITHOUT_PLAYER) {
        Jump.jumpsWithoutPlayer = 0;

        FancyError.show('action:jump:endless_loop', {
          targetLabel: this.label,
          jumps: MAX_JUMPS_WITHOUT_PLAYER,
          statement: `<code class='language-javascript'>"${this._statement}"</code>`,
          label: this.engine.state('label'),
          step: this.engine.state('step'),
        });

        throw new Error('The game jumped too many times in a row without waiting for the player.');
      }

      this.engine.stopAmbient();
      this.engine.showScreen('game');
      return Promise.resolve();
    }

    FancyError.show('action:jump:label_not_found', {
      targetLabel: this.label,
      availableLabels: Object.keys(this.engine.script() as Record<string, unknown>),
      statement: `<code class='language-javascript'>"${this._statement}"</code>`,
      label: this.engine.state('label'),
      step: this.engine.state('step'),
    });

    throw new Error('Label does not exist.');
  }

  override async apply(): Promise<void> {
    (this.engine.history('jump') as Array<{ source: { label: string; step: number }; destination: { label: string; step: number } }>).push({
      source: {
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      },
      destination: {
        label: this.label,
        step: 0,
      },
    });
    this.engine.state({
      step: 0,
      label: this.label,
    });

    const textBox = this.engine.element().find('[data-component="text-box"]').get(0) as (HTMLElement & { props?: { mode?: string } }) | undefined;

    if (textBox?.props?.mode !== 'nvl') {
      const dialogAction = this.engine.action('Dialog');

      if (dialogAction) {
        (dialogAction as unknown as { reset: () => void }).reset();
      }
    }

    (this.engine.history('label') as LabelHistoryItem[]).push({ label: this.label, step: this.engine.state('step') });

    // The label's statements run as part of whatever ran the jump (a click,
    // a choice's `Do`), so whatever holds the game while that runs (the
    // engine lock, the choice) holds it until the label reaches a statement
    // that waits for the player.
    await this.engine.run(this.engine.label()[this.engine.state('step')]).catch(() => {});
  }

  // Jump is right now not reversible due to complications with the logic for it
  override async willRevert(): Promise<void> {
    if (this.engine.history('jump').length > 0) {
      return Promise.resolve();
    }

    throw new Error('No elements in history available.');
  }

  override async revert(): Promise<void> {
    const last = this.engine.history('jump')[this.engine.history('jump').length - 1];

    if (typeof last !== 'undefined') {
      this.engine.state({
        step: last.source.step,
        label: last.source.label,
      });
      return Promise.resolve();
    }

    throw new Error('No elements in history available.');
  }

  override async didRevert(): Promise<ActionRevertResult> {
    this.engine.history('jump').pop();
    this.engine.history('label').pop();
    return { advance: true, step: false };
  }
}

export default Jump;
