import { Text } from '@aegis-framework/artemis';
import type { Properties } from '@aegis-framework/pandora';
import { DateTime } from 'luxon';

import Component from '../../lib/Component';

interface SaveSlotData {
  name?: string;
  date: string;
  image?: string;
  screenshot?: string;
  Engine?: {
    Scene: string;
  };
  Name?: string;
  Date?: string;
  game?: {
    state: {
      background?: string;
      scene?: string;
    };
  };
}

/**
 * The date of a save as the player reads it. Saves keep it as an ISO date,
 * shown in the player's own format. A save made with v1.4.1 kept it already
 * written for the player (its browser's toLocaleString ()), so it's shown as
 * it is.
 */
const readableDate = (date: string): string => {
  const parsed = DateTime.fromISO(date);

  if (parsed.isValid) {
    return parsed.toLocaleString(DateTime.DATETIME_MED_WITH_SECONDS);
  }

  return date;
};

/**
 * The name of a save. Before 2.9.0, an autosave was named with its ISO date:
 * show it like the date.
 */
const readableName = (name: string, date: string): string => {
  if (name !== '' && name === date) {
    return readableDate(date);
  }

  return name;
};

interface SaveSlotProps extends Properties {
  slot?: string;
  name: string;
  date: string;
  screenshot: string;
  image: string;
}

class SaveSlot extends Component<SaveSlotProps, Properties> {
  static override tag = 'save-slot';

  data: SaveSlotData | null = null;

  private _screenshotObjectUrl: string | null = null;

  static override bind(): Promise<void> {
    const self = this;

    this.engine.registerListener('delete-slot', {
      callback: async () => {
        const target = this.engine.global('delete_slot') as string | null;

        if (!target) {
          return;
        }

        // Read save data to get screenshot key before deleting
        try {
          const rawData = await this.engine.Storage.get(target);
          const data = rawData as SaveSlotData;

          if (data?.screenshot) {
            await this.engine.onDeleteScreenshot(data.screenshot);
          }
        } catch {
          // Save data may be corrupt, proceed with deletion
        }

        // Delete the slot from the storage
        this.engine.Storage.remove(target);

        // Reset the temporal delete slot variable
        this.engine.global('delete_slot', null);
        this.engine.dismissAlert('slot-deletion');
      },
    });

    const engine = this.engine;

    this.engine.on('click', '[data-component="slot-container"] [data-delete]', function(this: HTMLElement, event: Event) {
      event.stopImmediatePropagation();
      event.stopPropagation();
      event.preventDefault();

      engine.debug.debug('Registered Click on Slot Delete Button');

      const deleteSlot = (this as HTMLElement).dataset.delete;

      if (deleteSlot) {
        engine.global('delete_slot', deleteSlot);

        engine.Storage.get(deleteSlot).then((data: unknown) => {
          const saveData = data as SaveSlotData;

          engine.alert('slot-deletion', {
            message: 'SlotDeletion',
            context: typeof saveData.name !== 'undefined' ? readableName(saveData.name, saveData.date) : readableDate(saveData.date ?? saveData.Date ?? ''),
            actions: [
              {
                label: 'Delete',
                listener: 'delete-slot',
              },
              {
                label: 'Cancel',
                listener: 'dismiss-alert',
              },
            ],
          });
        });
      }
    });

    return Promise.resolve();
  }

  constructor() {
    super();
    this.props = {
      slot: undefined,
      name: '',
      date: '',
      screenshot: '',
      image: '',
    };

    this.data = null;
  }

  override async willMount(): Promise<void> {
    const slotKey = this.props.slot;

    if (!slotKey) {
      this.engine.debug.error('SaveSlot: No slot key provided');
      return;
    }

    const rawData = await this.engine.Storage.get(slotKey);
    const data = rawData as SaveSlotData;
    this.data = data;

    if (typeof data.Engine !== 'undefined') {
      data.name = data.Name;

      // v1.4.1 wrote the date in the format of the player's browser, which
      // can't be read back reliably: readableDate () shows it as it is.
      data.date = data.Date ?? '';
      data.image = data.Engine.Scene;
    }

    let screenshotUrl = '';

    if (data.screenshot) {
      try {
        if (this._screenshotObjectUrl) {
          URL.revokeObjectURL(this._screenshotObjectUrl);
          this._screenshotObjectUrl = null;
        }

        screenshotUrl = await this.engine.onLoadScreenshot(data.screenshot);

        if (screenshotUrl.startsWith('blob:')) {
          this._screenshotObjectUrl = screenshotUrl;
        }
      } catch (e) {
        this.engine.debug.warn('Failed to load screenshot for slot', slotKey, e);
      }
    }

    this.setProps({
      name: data.name ?? '',
      date: data.date,
      image: data.image ?? '',
      screenshot: screenshotUrl,
    });
  }

  override async willUnmount(): Promise<void> {
    if (this._screenshotObjectUrl) {
      URL.revokeObjectURL(this._screenshotObjectUrl);
      this._screenshotObjectUrl = null;
    }
  }

  override render(): string {
    let background = '';

    if (this.props.screenshot) {
      background = `url(${this.props.screenshot})`;
    } else {
      const assetsPath = this.engine.setting('AssetsPath') as { root: string; scenes: string };
      const hasImage = this.props.image && this.engine.asset('scenes', this.props.image);

      if (hasImage) {
        background = `url(${assetsPath.root}/${assetsPath.scenes}/${this.engine.asset('scenes', this.props.image)})`;
      } else if (this.data && 'game' in this.data && this.data.game) {
        if (this.data.game.state.background) {
          background = this.data.game.state.background;

          if (background.indexOf(' with ') > -1) {
            background = Text.prefix(' with ', background);
          }

          background = Text.suffix('show background', background);
        } else if (this.data.game.state.scene) {
          background = this.data.game.state.scene;

          if (background.indexOf(' with ') > -1) {
            background = Text.prefix(' with ', background);
          }

          background = Text.suffix('show scene', background);
        }
      }
    }

    const useBackgroundImage = !!this.props.screenshot || (this.props.image && this.engine.asset('scenes', this.props.image));

    return `
      <button data-delete='${this.props.slot}' aria-label="${this.engine.string('Delete')} Slot ${readableName(this.props.name, this.props.date)}"><span class='fas fa-times'></span></button>
      <small class='badge'>${readableName(this.props.name, this.props.date)}</small>
      <div data-content="background" style="${useBackgroundImage ? 'background-image' : 'background'}: ${background}"></div>
      <figcaption>${readableDate(this.props.date)}</figcaption>
    `;
  }
}

export default SaveSlot;
