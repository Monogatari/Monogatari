import type { Properties } from '@aegis-framework/pandora';

import { translateLabel } from '../../engine/i18n';
import { MenuComponent } from '../../lib/MenuComponent';
import type { MenuButton } from '../../lib/types';

class MainMenu extends MenuComponent<Properties, Properties> {
  static override tag = 'main-menu';

  override render(): string {
    const staticContext = this.constructor as typeof MainMenu;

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

      const hasIcon = typeof button.icon === 'string' && button.icon !== '';

      if (hasIcon) {
        element.setAttribute('icon', button.icon as string);
      }

      element.setAttribute('string', button.string);

      element.setAttribute('tabindex', '0');

      // A key of an interface string follows the player's language; any
      // other text shows as written.
      const label = translateLabel(this.engine, button.string);

      element.innerHTML = `
        ${hasIcon ? `<span class="${button.icon}"></span>` : ''}
        <span${label.key !== null ? ` data-string="${label.key}"` : ''}>${label.text}</span>
      `;

      return element.outerHTML;
    }).join(' ');
  }
}

export default MainMenu;
