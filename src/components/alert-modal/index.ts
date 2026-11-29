import { translateLabel } from '../../engine/i18n';
import Component from '../../lib/Component';

class AlertDialog extends Component {
  constructor() {
    super();

    this.props = {
      active: true,
      message: '',
      context: null,
      editable: false,
      actions: [],
    };
  }

  async onPropsUpdate(property: string, oldValue: unknown, newValue: unknown) {
    if (property === 'active') {
      if (newValue === true) {
        this.classList.toggle('modal--active');
      }
    }
  }

  async willMount() {
    this.classList.add('modal', 'modal--active');
  }

  render() {
    const { message, context, editable, actions } = this.props;

    // The message and the buttons' labels are keys of interface strings
    // ('SlotDeletion', 'Delete'), which follow the player's language, or text
    // shown as written.
    const text = translateLabel(this.engine, String(message));

    const buttons = Array.isArray(actions) ? actions.map((action) => {
      const label = translateLabel(this.engine, String(action.label));

      return `<button data-action="${action.listener}"${label.key !== null ? ` data-string="${label.key}"` : ''}>${label.text}</button>`;
    }) : [];

    return `
      <div class="modal__content" data-content="wrapper">
        <p${text.key !== null ? ` data-string="${text.key}"` : ''} data-content="message">${text.text}</p>
        ${context ? `${editable ? `<input type="text" data-content="context" value="${context}" />` : `<small data-content="context">${context}</small>`}` : ''}
        ${Array.isArray(actions) ? `<div data-content="actions">
          ${buttons.join('')}
        </div>` : ''}
      </div>
    `;
  }
}

AlertDialog.tag = 'alert-modal';

export default AlertDialog;
