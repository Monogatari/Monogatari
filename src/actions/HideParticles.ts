import { ActionApplyResult, ActionInstance, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

export class HideParticles extends Action {
  static override id = 'Hide::Particles';

  static override matchString([hide, type]: string[]): boolean {
    return hide === 'hide' && type === 'particles';
  }

  constructor([hide, type]: string[]) {
    super();
  }

  override async apply(): Promise<void> {
    const particlesAction = this.engine.action('Particles') as { stop?: () => void } | undefined;

    if (particlesAction?.stop) {
      particlesAction.stop();
    }
  }

  override async didApply(): Promise<ActionApplyResult> {
    // What was showing before, so going back brings back exactly that
    this.engine.history('particleState').push(this.engine.state('particles'));

    this.engine.state({
      particles: '',
    });
    return { advance: true };
  }

  /**
   * Show a particle system again from its statement, without adding it to
   * the history.
   */
  async restore(statement: string): Promise<void> {
    const action = this.engine.prepareAction(statement, { cycle: 'Application' }) as ActionInstance | null;

    if (action === null) {
      return;
    }

    await action.willApply();
    await action.apply();
    await action.didApply({ updateHistory: false, updateState: true });
  }

  override async revert(): Promise<void> {
    const previous = this.engine.history('particleState').pop();

    if (typeof previous === 'string') {
      if (previous !== '') {
        await this.restore(previous);
      }

      return;
    }

    // A save from before 2.9.0 has no entry: bring back the last system
    // shown, as going back did then.
    const history = this.engine.history('particle') as string[];

    if (history.length > 0) {
      await this.restore(history[history.length - 1]);
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default HideParticles;
