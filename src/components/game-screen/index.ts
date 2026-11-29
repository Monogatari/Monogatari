import ScreenComponent from '../../lib/ScreenComponent';

class GameScreen extends ScreenComponent {
  static override async shouldProceed() {
    if (this.engine.element().find('[data-screen="game"]').isVisible()) {
      return;
    }

    throw new Error('Game screen is not visible.');
  }

  static override async bind() {
    const engine = this.engine;

    engine.on('click', '[data-screen="game"] *:not([data-choice]):not([data-action]):not([data-delete])', async function(this: HTMLElement, event: Event) {
      // Don't proceed when the click was on a button of its own (an element
      // with data-action, data-delete or data-choice, or something inside one).
      // Check the element that was clicked, not only the one this listener
      // matched: for a click on such a button, the match is its parent.
      const target = event.target instanceof Element ? event.target : this;
      const button = target.closest('[data-action], [data-delete], [data-choice]');

      if (button && button.closest('[data-screen="game"]')) {
        return;
      }

      engine.debug.debug('Next Statement Listener');

      try {
        await engine.proceed({ userInitiated: true, skip: false, autoPlay: false });
      } catch (e: unknown) {
        engine.debug.log(`Click Proceed Prevented\nReason: ${e}`);
      }
    });

    if (engine.setting('AllowRollback') === true) {
      engine.registerListener('back', {
        keys: 'left',
        callback: async () => {
          try {
            await engine.rollback();
          } catch (e: unknown) {
            engine.debug.log(`Rollback Prevented\nReason: ${e}`);
          }
        },
      });
    }
  }

  async didMount(): Promise<void> {
    this.engine.on('didUpdateState', (event: Event) => {
      const { detail: { newState: { label } } } = event as CustomEvent<{ newState: { label?: string } }>;

      if (label) {
        this.element().data('label', label);
      }
    });
  }

  render(): string {
    return `
      <div data-content="visuals">
        <div id="tsparticles" data-ui="particles"></div>
        <div id="background" data-ui="background"></div>
      </div>
    `;
  }
}

GameScreen.tag = 'game-screen';

export default GameScreen;
