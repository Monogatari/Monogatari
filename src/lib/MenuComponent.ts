import type { Properties } from '@aegis-framework/pandora';

import Component from './Component';
import type { Configuration, MenuButton } from './types';

/**
 * MenuComponent is a base class for menu-type components.
 * Menus manage a collection of buttons that can be dynamically added, removed, or reordered.
 *
 * @class MenuComponent
 * @template P - The type of the component's props (must extend Properties)
 * @template S - The type of the component's state (must extend Properties)
 */
class MenuComponent<
  P extends Properties = Properties,
  S extends Properties = Properties,
> extends Component<P, S> {
  static override tag: string = 'menu-component';

  /**
   * A menu keeps its buttons in the engine's configuration, under its tag, so
   * `configuration ('buttons')` and `configuration ({ buttons })` read and
   * replace that list (and redraw the menu). Other keys work as on any
   * component.
   */
  static override configuration(object: string | Configuration | null = null, value?: unknown): Configuration | unknown {
    if (object === 'buttons') {
      if (typeof value === 'undefined') {
        return this.buttons();
      }

      this.setButtons(value as MenuButton[]);
      return;
    }

    if (object !== null && typeof object === 'object' && 'buttons' in object) {
      const { buttons, ...rest } = object;

      this.setButtons(buttons as MenuButton[]);

      if (Object.keys(rest).length > 0) {
        super.configuration(rest);
      }

      return;
    }

    if (object === null) {
      return Object.assign({}, super.configuration(), { buttons: this.buttons() });
    }

    return super.configuration(object, value);
  }

  /**
   * Replace the whole list of buttons and redraw the menu
   */
  static setButtons(buttons: MenuButton[]): void {
    this.saveButtons(buttons);
  }

  /**
   * Store the buttons in the engine's configuration. The engine redraws the
   * menu registered for the tag; a class that isn't the registered one (a
   * subclass a game uses under the same tag) redraws its own elements.
   */
  private static saveButtons(buttons: MenuButton[]): void {
    this.engine.configuration(this.tag, {
      buttons,
    });

    if (this.engine.component(this.tag) !== this) {
      void this.onConfigurationUpdate();
    }
  }

  /**
   * Add a button to the menu
   */
  static addButton(button: MenuButton): void {
    this.saveButtons([...this.buttons(), button]);
  }

  /**
   * Add a button after another button
   */
  static addButtonAfter(after: string, button: MenuButton): void {
    const index = this.buttons().findIndex((b: MenuButton) => b.string === after);
    const buttons = [...this.buttons()];

    if (index > -1) {
      buttons.splice(index + 1, 0, button);
      this.saveButtons(buttons);
    }
  }

  /**
   * Add a button before another button
   */
  static addButtonBefore(before: string, button: MenuButton): void {
    const index = this.buttons().findIndex((b: MenuButton) => b.string === before);
    const buttons = [...this.buttons()];

    if (index > -1) {
      buttons.splice(index, 0, button);
      this.saveButtons(buttons);
    }
  }

  /**
   * Remove a button by its string identifier
   */
  static removeButton(string: string): void {
    this.saveButtons(this.buttons().filter((button: MenuButton) => button.string !== string));
  }

  /**
   * Get all buttons
   */
  static buttons(): MenuButton[] {
    const config = this.engine.configuration(this.tag) as { buttons: MenuButton[] };
    return config.buttons;
  }

  /**
   * Find a button by its string identifier
   */
  static button(string: string): MenuButton | undefined {
    return this.buttons().find((button: MenuButton) => button.string === string);
  }

  /**
   * Called when configuration is updated - re-renders all instances. Elements
   * the browser hasn't upgraded yet are skipped: their first render reads the
   * new configuration.
   */
  static async onConfigurationUpdate(): Promise<void> {
    const elements = document.querySelectorAll(this.tag);
    const renders: Promise<void>[] = [];

    for (const element of elements) {
      // forceRender () goes through Pandora, so a template set for the menu and
      // the markup written inside its tag are kept
      if (element instanceof Component && element.isConnected) {
        renders.push(element.forceRender());
      }
    }

    await Promise.all(renders);
  }

  /**
   * Render the menu buttons
   */
  render(): string {
    const staticContext = this.constructor as typeof MenuComponent;

    return staticContext.buttons().map((button: MenuButton) => {
      // A user could create a custom element to display all or specific
      // buttons. If no element was set on the button's definition, we'll
      // assume it to be a simple button.
      if (typeof button.element !== 'string') {
        button.element = 'button';
      }

      const element = document.createElement(button.element);

      if (typeof button.data === 'object') {
        for (const key of Object.keys(button.data)) {
          element.dataset[key] = button.data[key];
        }
      }

      if (typeof button.icon === 'string' && button.icon !== '') {
        element.setAttribute('icon', button.icon);
      }

      element.setAttribute('string', button.string);

      return element.outerHTML;
    }).join(' ');
  }
}

export { MenuComponent };
