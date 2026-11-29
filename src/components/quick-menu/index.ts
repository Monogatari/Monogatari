import { translateLabel } from './../../engine/i18n';
import { MenuComponent } from './../../lib/MenuComponent';

class QuickMenu extends MenuComponent {
  static override tag = 'quick-menu';

  static async init() {
    const skipSpeed = this.engine.setting('Skip') as number;
    const allowRollback = this.engine.setting('AllowRollback') as boolean;

    // Remove the Skip text button if it has been disabled on the game settings
    if (skipSpeed <= 0) {
      this.removeButton('Skip');
    }

    // Remove the Back button if it has been disabled on the game settings
    if (!allowRollback) {
      this.removeButton('Back');
    }
  }

  render() {
    const buttons = (this.constructor as typeof QuickMenu).buttons();

    return buttons.map((button, index) => {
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

      const hasIcon = typeof button.icon === 'string' && button.icon !== '';

      if (hasIcon) {
        element.setAttribute('icon', button.icon as string);
      }

      element.setAttribute('string', button.string);
      element.setAttribute('tabindex', '0');

      // The label is hidden on narrow screens, where only the icon shows, so
      // the button points at it for its name instead of relying on its text.
      element.setAttribute('aria-labelledby', `quick-menu-label-${index}`);

      // A key of an interface string follows the player's language; any
      // other text shows as written.
      const label = translateLabel(this.engine, button.string);

      element.innerHTML = `
        ${hasIcon ? `<span class="${button.icon}"></span>` : ''}
        <span${label.key !== null ? ` data-string="${label.key}"` : ''} id="quick-menu-label-${index}">${label.text}</span>
      `;

      return element.outerHTML;
    }).join(' ');
  }
}

export default QuickMenu;
