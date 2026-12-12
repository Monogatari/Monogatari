import { $_ } from '@aegis-framework/artemis';
import type { Properties } from '@aegis-framework/pandora';

import { translateLabel } from '../../engine/i18n';
import Component from '../../lib/Component';

/**
 * Input option for select, radio, or checkbox types
 */
export interface InputOption {
  value: string | number;
  label: string;
}

/**
 * Input type for text-input component
 */
export type TextInputType =
  | 'text'
  | 'password'
  | 'email'
  | 'url'
  | 'number'
  | 'color'
  | 'file'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'time'
  | 'week'
  | 'tel'
  | 'range'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox';

/**
 * Props for TextInput component
 */
export interface TextInputProps extends Properties {
  text: string;
  type: TextInputType;
  default: string | number | null;
  options: InputOption[];
  warning: string;
  actionString: string;
  onSubmit: (value: string | string[]) => void | Promise<void>;
  validate: (value: string | string[]) => boolean | Promise<boolean>;
  callback: () => void;
  classes: string;
  attributes: Record<string, string | number | boolean>;
}

/**
 * State for TextInput component
 */
export interface TextInputState extends Properties {
  active: boolean;
}

class TextInput extends Component<TextInputProps, TextInputState> {
  static override tag = 'text-input';

  constructor() {
    super();

    this.state = {
      active: true,
    };

    this.props = {
      text: '',
      type: 'text',
      default: null,
      options: [],
      warning: '',
      actionString: 'OK',
      onSubmit: () => {},
      validate: () => true,
      callback: () => {},
      classes: '',
      attributes: {},
    };
  }

  override shouldProceed(): Promise<void> {
    return Promise.reject('Input is awaiting user input.');
  }

  override willRollback(): Promise<void> {
    this.remove();
    return Promise.resolve();
  }

  override onStateUpdate(property: string, _oldValue: unknown, newValue: unknown): Promise<void> {
    if (property === 'active') {
      if (newValue === true) {
        this.classList.toggle('modal--active');
      }
    }

    return Promise.resolve();
  }

  override willMount(): Promise<void> {
    this.classList.add('modal', 'modal--active');

    // Check if a list of classes has been defined and if the list is not empty
    if (typeof this.props.classes === 'string' && this.props.classes !== '') {
      this.props.classes.split(' ').forEach((className) => {
        if (className) {
          this.classList.add(className);
        }
      });
    }

    return Promise.resolve();
  }

  override didMount(): Promise<void> {
    this.addEventListener('submit', (event) => {
      event.stopPropagation();
      event.preventDefault();
      let inputValue: string | string[] = '';

      // Retrieve the value submitted
      if (this.props.type === 'radio') {
        const checked = this.element().find('[data-content="field"]:checked');

        if (checked.exists()) {
          inputValue = checked.value() as string;
        } else {
          inputValue = '';
        }
      } else if (this.props.type === 'checkbox') {
        inputValue = [];

        this.element().find('[data-content="field"]:checked').each((element) => {
          (inputValue as string[]).push($_(element).value() as string);
        });
      } else {
        inputValue = this.content('field').value() as string;
      }

      // Run the validation function asynchronously. If it returns false,
      // it means the input is invalid and we have to show the warning message.
      this.engine.assertAsync(this.props.validate as (...args: unknown[]) => unknown, this.engine, [inputValue]).then(() => {
        // Once validation was done, we run the Save function where usually,
        // the input received will be saved on the storage or used for other
        // actions.
        this.engine.assertAsync(this.props.onSubmit as (...args: unknown[]) => unknown, this.engine, [inputValue]).then(() => {
          // Nothing to do here
        }).catch(() => {
          // Nothing to do here
        }).finally(() => {
          this.remove();
          this.props.callback();
        });
      }).catch(() => {
        // Show the warning message since the input was invalid
        this.content('warning').text(this.engine.replaceVariables(this.props.warning));
      });
    });

    // For inputs that require a text field, we place the default value after
    // mount instead of in-creation because this way, the cursor will be placed
    // at the end of the default value. If we did it in-creation, it would
    // be placed at the start. A file field can't be given a value.
    const text: TextInputType[] = ['text', 'textarea', 'password', 'email', 'url', 'number', 'color', 'date', 'datetime-local', 'month', 'time', 'week', 'tel', 'range'];
    const { type, default: defaultValue } = this.props;

    if (text.indexOf(type) > -1) {
      if (defaultValue !== null && defaultValue !== '') {
        this.content('field').value(typeof defaultValue === 'string' ? this.engine.replaceVariables(defaultValue) : defaultValue);
      }
    }

    this.content('field').get(0)?.focus();
    return Promise.resolve();
  }

  override render(): string {
    const { type, default: defaultValue, options, attributes } = this.props;
    const text: TextInputType[] = ['text', 'password', 'email', 'url', 'number', 'color', 'file', 'date', 'datetime-local', 'month', 'time', 'week', 'tel', 'range'];
    let input = '';
    let attr = '';

    if (typeof attributes === 'object' && attributes !== null) {
      attr = Object.keys(attributes).map((key) => {
        let value = attributes[key];

        // If it's a string value, we'll do the variable interpolation
        // for it.
        if (typeof value === 'string') {
          value = this.engine.replaceVariables(value, { escapeValues: true });
        }

        return `${key}="${value}"`;
      }).join(' ');
    }

    if (text.indexOf(type) > -1) {
      input = `<input data-content="field" name="field" type="${type}" tabindex="0" ${attr}>`;
    } else if (type === 'textarea') {
      input = `<textarea data-content="field" name="field" tabindex="0" ${attr}></textarea>`;
    } else if (type === 'select') {
      const optionElements = options.map((o) => {
        let selected = '';
        let parsedDefault = defaultValue;

        // If the default value provided is a string, we need to do the variable
        // interpolation for it.
        if (typeof defaultValue === 'string' && defaultValue !== null && defaultValue !== '') {
          parsedDefault = this.engine.replaceVariables(defaultValue);

          // We're doing a == comparison instead of === since the numeric
          // values could be a string.
          if (parsedDefault == this.engine.replaceVariables(String(o.value))) {
            selected = 'selected';
          }
        } else if (typeof defaultValue === 'number') {
          // We're doing a == comparison instead of === since the numeric
          // values could be a string.
          if (parsedDefault == o.value) {
            selected = 'selected';
          }
        }

        return `<option value="${typeof o.value === 'string' ? this.engine.replaceVariables(o.value, { escapeValues: true }) : o.value}" ${selected}>${this.engine.replaceVariables(o.label, { escapeValues: true })}</option>`;
      }).join('');

      input = `<select data-content="field" name="field" tabindex="0" ${attr}>${optionElements}</select>`;
    } else if (type === 'radio' || type === 'checkbox') {
      input = options.map((o, index) => {
        let checked = '';
        let parsedDefault = defaultValue;

        // If the default value provided is a string, we need to do the variable
        // interpolation for it.
        if (typeof defaultValue === 'string' && defaultValue !== null && defaultValue !== '') {
          parsedDefault = this.engine.replaceVariables(defaultValue);

          // We're doing a == comparison instead of === since the numeric
          // values could be a string.
          if (parsedDefault == this.engine.replaceVariables(String(o.value))) {
            checked = 'checked';
          }
        } else if (typeof defaultValue === 'number') {
          // We're doing a == comparison instead of === since the numeric
          // values could be a string.
          if (parsedDefault == o.value) {
            checked = 'checked';
          }
        }

        return `
          <div class="input-pair">
            <input data-content="field" id="field_${index}" name="field" type="${type}" value="${typeof o.value === 'string' ? this.engine.replaceVariables(o.value, { escapeValues: true }) : o.value}" ${checked} tabindex="0" ${attr}>
            <label for="field_${index}">${this.engine.replaceVariables(o.label, { escapeValues: true })}</label>
          </div>
        `;
      }).join('');
    }

    // The button's label is the key of an interface string ('OK'), which
    // follows the player's language, or text shown as written ('Send it').
    const button = translateLabel(this.engine, this.props.actionString);

    return `
      <form class="modal__content">
        <p data-content="message" >${this.props.text}</p>
        ${input}
        <small data-content="warning" class="block"></small>
        <div>
          <button type='submit' tabindex="0"${button.key !== null ? ` data-string="${button.key}"` : ''}>${button.text}</button>
        </div>
      </form>
    `;
  }
}

export default TextInput;
