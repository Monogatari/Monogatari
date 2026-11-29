import type { Properties } from '@aegis-framework/pandora';

import ScreenComponent, { ScreenState } from '../../lib/ScreenComponent';

/**
 * Credits content type - can be a string or a record of credit items
 */
export type CreditsContent = string | Record<string, string | string[]>;

/**
 * Credits configuration
 */
export type CreditsConfiguration = Record<string, CreditsContent>;

/**
 * Props for CreditsScreen component
 */
export interface CreditsScreenProps extends Properties {
  credits: CreditsConfiguration;
}

class CreditsScreen extends ScreenComponent<CreditsScreenProps, ScreenState> {
  static override tag = 'credits-screen';

  static override init(): Promise<void> {
    if (Object.keys(this.engine.configuration('credits') as object).length > 0) {
      const mainMenu = this.engine.component('main-menu') as { addButton?: (btn: { string: string; icon: string; data: { action: string; open: string } }) => void } | undefined;

      if (mainMenu?.addButton) {
        mainMenu.addButton({
          string: 'Credits',
          icon: '',
          data: {
            action: 'open-screen',
            open: 'credits',
          },
        });
      }
    }

    return Promise.resolve();
  }

  constructor() {
    super();

    this.props = {
      credits: {},
    };
  }

  override willMount(): Promise<void> {
    super.willMount();
    this.setProps({
      credits: this.engine.configuration('credits') as CreditsConfiguration,
    });
    return Promise.resolve();
  }

  override render(): string {
    // The credits' own markup (a link to an artist's page) stays, and the
    // values of the variables in them show as text, like in dialog.
    const replace = (text: string): string => this.engine.replaceVariables(text, { escapeValues: true });

    const items = Object.keys(this.props.credits).map((section) => {
      let html = `<h3>${replace(section)}</h3><div>`;
      const content = this.props.credits[section];

      // A section written as text is a single line under its heading
      if (typeof content === 'string') {
        return `${html}<p><span>${replace(content)}</span></p></div>`;
      }

      for (const key of Object.keys(content)) {
        const title = replace(key);
        let value: string | string[] = content[key];

        if (value instanceof Array) {
          value = value.join(', ');
        }

        if (typeof value === 'string') {
          value = replace(value);
        }

        if (title.indexOf('_') === 0) {
          html += `<p><span>${value}</span></p>`;
        } else {
          html += `<p><b>${title}</b><span>${value}</span></p>`;
        }
      }

      html += '</div>';

      return html;
    }).join('');

    return `
      <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
      <h2 data-string="Credits" data-content="title">Credits</h2>
      <div data-content="credits" data-ui="credits">
        ${items}
      </div>
    `;
  }
}

export default CreditsScreen;
