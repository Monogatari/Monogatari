import { Util } from '@aegis-framework/artemis';

import { ActionApplyResult, ActionInstance, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { FancyError } from './../lib/FancyError';
import { parseCanvasStatement } from './Canvas';

export class HideCanvas extends Action {
  static override id = 'Hide::Canvas';

  static override matchString([hide, type]: string[]): boolean {
    return hide === 'hide' && type === 'canvas';
  }

  name: string;
  object: any;
  element: any;
  classes: string[];

  // The `show canvas` statement of the canvas this hide removes, so going back
  // shows that one again (an object can be shown in two modes at once)
  hidden: string | null = null;

  // Whether going back found what this hide removed in the history
  recorded = false;

  // Whether this hide is the script's current statement. A canvas hiding
  // itself from its own code (this.run ('hide canvas …')) is never gone back
  // over, so it records nothing.
  fromScript = false;

  constructor([hide, canvas, name, ...rest]: string[]) {
    super();

    this.name = name;
    const canvasAction = this.engine.action('Canvas') as { objects?: (name: string) => Record<string, unknown> } | undefined;
    this.object = canvasAction?.objects?.(name) ?? null;

    this.element = document.querySelector(`[data-component="canvas-container"][canvas="${this.name}"]`);

    // Every word after the name is a class, with or without `with` before
    // them, as with hide image
    this.classes = rest.filter((word) => word !== '' && word !== 'with');
  }

  /**
   * The last `show canvas` statement that showed this object.
   */
  lastShown(): string | null {
    const history = this.engine.history('canvas') as string[];

    for (let i = history.length - 1; i >= 0; i--) {
      if (parseCanvasStatement(history[i].split(' ')).name === this.name) {
        return history[i];
      }
    }

    return null;
  }

  /**
   * Show a canvas again, the way its `show canvas` statement showed it.
   */
  async showAgain(statement: string): Promise<void> {
    const action = this.engine.prepareAction(statement, { cycle: 'Application' }) as ActionInstance | null;

    if (action !== null) {
      await action.willApply();
      await action.apply();
      await action.didApply({ updateHistory: false, updateState: true });
    }
  }

  override async willApply(): Promise<void> {
    // The canvas hidden is the first one of that name in the game state, so
    // the one stopped, the one removed and the one forgotten are the same
    // when an object is shown twice.
    const entry = (this.engine.state('canvas') as string[]).find((statement) => parseCanvasStatement(statement.split(' ')).name === this.name);

    if (typeof entry !== 'undefined') {
      const { mode } = parseCanvasStatement(entry.split(' '));
      const element = document.querySelector(`[data-component="canvas-container"][canvas="${this.name}"][mode="${mode}"]`);

      if (element !== null) {
        this.element = element;
      }
    }

    this.hidden = typeof entry !== 'undefined' ? entry : this.lastShown();
    this.fromScript = (this.engine.label() as unknown[])[this.engine.state('step') as number] === this._statement;

    if (this.element === null) {
      FancyError.show('action:hide_canvas:not_shown', {
        name: this.name,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
      throw new Error('Attempted to hide a canvas that was not being shown.');
    }
  }

  override async apply(): Promise<void> {
    const { object } = this.element.props;

    await Util.callAsync(object.stop, this.engine, this.element.layers, object.props, object.state, this.element);

    if (this.classes.length > 0) {
      const el = this.element.element();
      el.addClass('animated');

      for (const newClass of this.classes) {
        if (newClass) {
          el.addClass(newClass);
        }
      }

      el.data('visibility', 'invisible');

      // A class that animates nothing never ends an animation: remove it now
      if (getComputedStyle(this.element).animationName === 'none') {
        this.element.remove();
        return;
      }

      // Remove item after a while to prevent it from showing randomly
      // when coming from a menu to the game because of its animation
      el.on('animationend', (e: Event) => {
        if ((e.target as HTMLElement).dataset.visibility === 'invisible') {
          // Remove only if the animation ends while the element is not visible
          (e.target as HTMLElement).remove();
        }
      });
    } else {
      this.element.remove();
    }
  }

  override async didApply(): Promise<ActionApplyResult> {
    if (this.fromScript) {
      (this.engine.history('hideCanvas') as (string | null)[]).push(this.hidden);
    }

    const mode = this.element?.props?.mode;
    let found = false;

    this.engine.state({
      canvas: this.engine.state('canvas').filter((item: string) => {
        if (!found) {
          const parsed = parseCanvasStatement(item.split(' '));

          if (parsed.name === this.name && (typeof mode !== 'string' || parsed.mode === mode)) {
            found = true;
            return false;
          }
        }

        return true;
      }),
    });
    return { advance: true };
  }

  override async revert(): Promise<void> {
    const hidden = this.engine.history('hideCanvas') as (string | null)[];

    if (hidden.length > 0) {
      this.recorded = true;

      const statement = hidden[hidden.length - 1];

      if (statement !== null) {
        await this.showAgain(statement);
      }

      return;
    }

    // A hide played before 2.9.0 (in a game loaded from an older save) left
    // no record: show the object's last statement again.
    const last = this.lastShown();

    if (last !== null) {
      await this.showAgain(last);
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    if (this.recorded) {
      (this.engine.history('hideCanvas') as (string | null)[]).pop();
    }

    return { advance: true, step: true };
  }
}

export default HideCanvas;
