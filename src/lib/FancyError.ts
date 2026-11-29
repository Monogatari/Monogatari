import { $_, $_ready, Debug, Text, Util } from '@aegis-framework/artemis';

import type { ErrorContext, ErrorTemplate, FancyErrorProps, QueuedError } from './types';

declare const Prism: { highlightAll: () => void } | undefined;

// Set by the debug module (engine/debug/debug.js) when it loads.
declare const MonogatariDebug: {
  registerErrors?: (fancyError: typeof FancyError) => void;
  pageErrors?: unknown[];
} | undefined;

// Where the dialog sends a developer who needs more help.
const HELP_LINKS = [
  { name: 'Help', url: 'https://monogatari.io/v2/help' },
  { name: 'Discord', url: 'https://discord.gg/gWSeDTz' },
  { name: 'GitHub', url: 'https://github.com/Monogatari/Monogatari/issues' },
];

// Shown in place of a value the caller passed as undefined or null.
const MISSING_VALUE = '(none)';

// A prop made of one placeholder and nothing else, like '{{elements}}'.
const WHOLE_PLACEHOLDER = /^\{\{(\w+)\}\}$/;

// The one kind of markup the engine passes in an error's context: a code
// block, `<code class='language-javascript'>…</code>`, maybe inside <pre>.
const CODE_BLOCK = /^(<pre>)?(<code class=(['"])language-[\w-]+\3>)([\s\S]*)<\/code>(<\/pre>)?$/;

/**
 * FancyError provides a visual error display for development environments.
 * It shows detailed error information in a modal overlay with syntax highlighting.
 */
export class FancyError {
  static queue: QueuedError[] = [];
  static registry: Map<string, ErrorTemplate> = new Map();

  // Whether errors shown before the page had a body are waiting for it
  private static waitingForPage: boolean = false;

  /**
   * Escape HTML entities to prevent XSS
   */
  private static escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Turn text that may already have its HTML escaped (&lt;b&gt;) back into
   * the text itself (<b>), so escaping it again shows it once.
   */
  private static unescapeHtml(text: string): string {
    const area = document.createElement('textarea');
    area.innerHTML = text;
    return area.value;
  }

  /**
   * Text from an error's context, as HTML that shows it as written. A code
   * block keeps its element, so the dialog can highlight it, and its text is
   * escaped. Callers may pass text already escaped or not: both show the same.
   */
  private static safeText(text: string): string {
    const block = text.match(CODE_BLOCK);

    if (block !== null) {
      const [, pre, open, , code, closePre] = block;

      return `${pre ?? ''}${open}${FancyError.escapeHtml(FancyError.unescapeHtml(code))}</code>${closePre ?? ''}`;
    }

    return FancyError.escapeHtml(FancyError.unescapeHtml(text));
  }

  /**
   * A value from an error's context, as the HTML a template shows it with:
   * text as written (a statement with a player's name in it can't add
   * markup to the dialog), and anything else as formatValue () shows it.
   */
  private static contextHtml(value: unknown): string {
    if (typeof value === 'string') {
      return FancyError.safeText(value);
    }

    if (Array.isArray(value) && !FancyError.containsElements(value)) {
      return value.length === 0 ? MISSING_VALUE : value.map((item) => FancyError.contextHtml(item)).join(', ');
    }

    return FancyError.formatValue(value);
  }

  /**
   * Whether a value is, or holds, elements of the page. Those are shown as
   * their markup instead of as text.
   */
  private static containsElements(value: unknown): boolean {
    if (value instanceof Element) {
      return true;
    }

    if (value instanceof NodeList || value instanceof HTMLCollection || Array.isArray(value)) {
      return Array.from(value as ArrayLike<unknown>).some((item) => item instanceof Element);
    }

    return false;
  }

  /**
   * Turn a value into the HTML the dialog shows: elements as their markup,
   * lists separated by commas, functions and classes by their name, and
   * undefined or null as "(none)". Text is inserted as it is: the templates'
   * own text is markup (a link, a code example). Values from an error's
   * context go through contextHtml () first.
   */
  private static formatValue(value: unknown): string {
    if (value === undefined || value === null) {
      return MISSING_VALUE;
    }

    if (typeof value === 'function') {
      return value.name || '(anonymous function)';
    }

    if (value instanceof Element) {
      return `<pre><code class='language-markup'>${FancyError.escapeHtml(value.outerHTML)}</code></pre>`;
    }

    if (value instanceof NodeList || value instanceof HTMLCollection || Array.isArray(value)) {
      const items = Array.from(value as ArrayLike<unknown>);

      if (items.length === 0) {
        return MISSING_VALUE;
      }

      const separator = FancyError.containsElements(items) ? '' : ', ';

      return items.map((item) => FancyError.formatValue(item)).join(separator);
    }

    if (typeof value === 'object') {
      try {
        return FancyError.escapeHtml(JSON.stringify(value));
      } catch {
        return FancyError.escapeHtml(String(value));
      }
    }

    return String(value);
  }

  /**
   * Generate the modal HTML for an error
   */
  private static generateModalHtml(error: QueuedError): string {
    const links = HELP_LINKS.map(({ name, url }) => {
      return `<p><b>${name}</b>: <a href='${url}' target='_blank' rel='noopener noreferrer'>${url}</a></p>`;
    }).join('');

    return `
      <div class='fancy-error modal modal--active' data-error='${error.id}'>
        <div class='modal__content'>
          <h2>${FancyError.escapeHtml(error.title)}</h2>
          <p>${FancyError.escapeHtml(error.message)}</p>
          <div class='padded text--left'>
            <h3>Details</h3>
            ${FancyError.render(error.props)}
            <hr class='separator--material'/>
            <h3>Need More Help?</h3>
            <div class='error-section'>
              <p>The Help page explains every error and what to include when you ask for help on Discord or GitHub:</p>
              ${links}
            </div>
            <button>Ok</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Attach click handler to dismiss an error modal
   */
  private static attachDismissHandler(id: string): void {
    $_(`[data-error="${id}"] button`).click(() => {
      $_(`[data-error="${id}"]`).remove();
      FancyError.pop();
    });

    if (typeof Prism !== 'undefined') {
      Prism.highlightAll();
    }
  }

  /**
   * Register an error template by ID.
   * IDs follow the convention: type:identifier:error_id (snake_case)
   * Examples:
   *   - action:jump:label_not_found
   *   - component:language_selection_screen:metadata_not_found
   *   - engine:translation:key_not_found
   */
  static register(id: string, template: ErrorTemplate): void {
    FancyError.registry.set(id, template);
  }

  /**
   * Interpolate placeholders in a string with context values.
   * Placeholders use the format: {{key}}
   */
  private static interpolate(text: string, context: ErrorContext, asHtml: boolean = true): string {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      // A placeholder the caller gives no value for stays as written, so a
      // template that names the wrong key is easy to spot.
      if (!Object.prototype.hasOwnProperty.call(context, key)) {
        return match;
      }

      // The title and the message are escaped whole when the dialog shows
      // them, so their values go in as they are.
      return asHtml ? FancyError.contextHtml(context[key]) : FancyError.formatValue(context[key]);
    });
  }

  /**
   * Deep interpolate an object, replacing all string placeholders with context values.
   */
  private static interpolateProps(props: FancyErrorProps, context: ErrorContext): FancyErrorProps {
    const result: FancyErrorProps = {};

    for (const key of Object.keys(props)) {
      const value = props[key];

      if (typeof value === 'string') {
        const whole = value.match(WHOLE_PLACEHOLDER);

        // Elements keep their own value, so render () can lay out their markup
        if (whole !== null && FancyError.containsElements(context[whole[1]])) {
          result[key] = context[whole[1]];
        } else {
          result[key] = FancyError.interpolate(value, context);
        }
      } else if (Array.isArray(value)) {
        result[key] = value.map((item) =>
          typeof item === 'string' ? FancyError.interpolate(item, context) : item);
      } else if (typeof value === 'object' && value !== null && !(value instanceof NodeList)) {
        result[key] = FancyError.interpolateProps(value as FancyErrorProps, context);
      } else {
        result[key] = value;
      }
    }

    return result;
  }

  /**
   * Whether the browser reported an error in one of the game's files while
   * the page loaded. The debug module keeps those errors and shows them.
   */
  static pageHadErrors(): boolean {
    return typeof MonogatariDebug === 'object'
      && Array.isArray(MonogatariDebug.pageErrors)
      && MonogatariDebug.pageErrors.length > 0;
  }

  /**
   * Show the oldest error waiting in the queue, if there is one. show () only
   * queues errors that should be seen (the debug module is loaded and the
   * level is above 0), so nothing else is checked here.
   */
  static pop(): void {
    if (FancyError.queue.length > 0) {
      const error = FancyError.queue.pop()!;
      $_('body').prepend(FancyError.generateModalHtml(error));
      FancyError.attachDismissHandler(error.id);
    }
  }

  /**
   * Show an error by registered ID with context, or with explicit title/message/props.
   *
   * Usage with registered error ID:
   *   FancyError.show('action:jump:label_not_found', { label: 'my_label', step: 5 });
   *
   * Usage with explicit parameters (legacy):
   *   FancyError.show('Error Title', 'Error message', { prop: 'value' });
   */
  static show(idOrTitle: string, contextOrMessage?: ErrorContext | string, propsArg?: FancyErrorProps): void {
    if (typeof MonogatariDebug === 'object' && Debug.currentLevel > 0) {
      let title: string;
      let message: string;
      let props: FancyErrorProps;

      // Check if this is a registered error ID
      let template = FancyError.registry.get(idOrTitle);

      // The debug module fills the catalog once the page has loaded. An error
      // shown before that, from code that runs while the page loads, asks it
      // to fill the catalog now.
      if (typeof template === 'undefined' && typeof contextOrMessage !== 'string' && typeof MonogatariDebug.registerErrors === 'function') {
        MonogatariDebug.registerErrors(FancyError);
        template = FancyError.registry.get(idOrTitle);
      }

      if (template && typeof contextOrMessage !== 'string') {
        // ID-based call: FancyError.show('error:id', { context })
        const context = (contextOrMessage || {}) as ErrorContext;
        title = FancyError.interpolate(template.title, context, false);
        message = FancyError.interpolate(template.message, context, false);
        props = FancyError.interpolateProps(template.props, context);

        // Merge any additional context properties that look like display props
        // (keys starting with capital letter or containing spaces) into the final props
        for (const key of Object.keys(context)) {
          if (/^[A-Z]/.test(key) || key.includes(' ')) {
            const value = context[key];

            props[key] = typeof value === 'string' ? FancyError.safeText(value) : value;
          }
        }
      } else {
        // Legacy call: FancyError.show('title', 'message', { props })
        title = idOrTitle || 'Error';
        message = (contextOrMessage as string) || 'An error has occurred! Please check the console so you get more insight.';
        props = propsArg || {};
      }

      const id = Util.uuid();

      const error: QueuedError = {
        id,
        title,
        message,
        props,
      };

      if ($_('body').length === 0) {
        // The page has no body yet: wait for it, and show the errors in the
        // order they happened.
        FancyError.queue.unshift(error);

        if (!FancyError.waitingForPage) {
          FancyError.waitingForPage = true;

          $_ready(() => {
            FancyError.waitingForPage = false;
            FancyError.pop();
          });
        }

        return;
      }

      if ($_('[data-error]').isVisible() || FancyError.waitingForPage) {
        FancyError.queue.unshift(error);
      } else {
        $_('body').prepend(FancyError.generateModalHtml(error));
        FancyError.attachDismissHandler(id);
      }
    }
  }

  /**
   * Whether a prop is a section of its own (like Help), shown under a heading
   * after the details.
   */
  private static isSection(value: unknown): value is FancyErrorProps {
    return typeof value === 'object'
      && value !== null
      && !Array.isArray(value)
      && !(value instanceof NodeList)
      && !(value instanceof HTMLCollection)
      && !(value instanceof Element);
  }

  /**
   * Render one detail: its name in bold, then its value.
   */
  private static renderDetail(key: string, value: unknown): string {
    if (FancyError.containsElements(value)) {
      return `<div><b>${key}</b>:</div>${FancyError.formatValue(value)}`;
    }

    if (Array.isArray(value)) {
      const items = value.map((item) => `<li>${FancyError.formatValue(item)}</li>`).join('');

      return `<details open><summary><b>${key}</b>:</summary><ul>${items}</ul></details>`;
    }

    return `<p><b>${key}</b>: ${FancyError.formatValue(value)}</p>`;
  }

  static render(props: FancyErrorProps = {}): string {
    let details = '<div class="error-section">';
    let sections = '';

    for (const key of Object.keys(props)) {
      const value = props[key];

      if (!FancyError.isSection(value)) {
        details += FancyError.renderDetail(key, value);
        continue;
      }

      sections += `<hr class='separator--material'/><h3>${Text.capitalize(key)}</h3><div class='error-section'>`;

      for (const property of Object.keys(value)) {
        if (property.indexOf('_') === 0) {
          sections += `<p>${FancyError.formatValue(value[property])}</p>`;
        } else {
          sections += FancyError.renderDetail(property, value[property]);
        }
      }

      sections += '</div>';
    }

    return `${details}</div>${sections}`;
  }
}
