import { Platform, Text } from '@aegis-framework/artemis';
import type { Properties } from '@aegis-framework/pandora';

import { type DesktopBridge, getDesktopBridge } from '../../lib/DesktopBridge';
import ScreenComponent, { ScreenState } from '../../lib/ScreenComponent';
import { mirrorTextSpeed } from '../../lib/typing-utils';

// Extend Window interface for desktop app support
declare global {
  interface Window {
    electron?: {
      send: (channel: string, data: unknown) => void;
      on: (channel: string, callback: (args: unknown) => void) => void;
    };
    electrobun?: {
      send: (channel: string, data: unknown) => void;
      on: (channel: string, callback: (args: unknown) => void) => void;
    };
  }
}

class SettingsScreen extends ScreenComponent<Properties, ScreenState> {
  static override tag = 'settings-screen';

  static override bind(): Promise<void> {
    // Fix for select labels
    const self = this;

    this.engine.on('click', '[data-select]', function(this: HTMLElement) {
      const selector = `[data-action='${this.dataset.select}']`;
      const target = self.engine.element().find(selector).get(0);

      if (target) {
        target.focus();

        const event = new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          view: window,
        });

        target.dispatchEvent(event);
      }
    });

    return Promise.resolve();
  }

  desktop(bridge: DesktopBridge): void {
    this.element().find('[data-action="set-resolution"]').value(this.engine.preference('Resolution') as string);

    window.onbeforeunload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      this.engine.alert('quit-warning', {
        message: 'Confirm',
        actions: [
          {
            label: 'Quit',
            listener: 'quit',
          },
          {
            label: 'Cancel',
            listener: 'dismiss-alert',
          },
        ],
      });
      return false;
    };

    bridge.send('window-info-request', {
      title: this.engine.setting('Name'),
      resizable: this.engine.setting('ForceAspectRatio') !== 'Global',
    });

    bridge.on('window-info-reply', (args: unknown) => {
      const { resizable, minWidth, maxWidth, minHeight, maxHeight } = args as {
        resizable: boolean;
        minWidth: number;
        maxWidth: number;
        minHeight: number;
        maxHeight: number;
      };

      if (!resizable) {
        const aspectRatio = (this.engine.setting('AspectRatio') as string).split(':');
        const aspectRatioWidth = parseInt(aspectRatio[0]);
        const aspectRatioHeight = parseInt(aspectRatio[1]);

        const sizes: Array<{ width: number; height: number }> = [];

        for (let i = 0; i < 488; i += 8) {
          const calculatedWidth = aspectRatioWidth * i;
          const calculatedHeight = aspectRatioHeight * i;

          if (calculatedWidth >= minWidth && calculatedHeight >= minHeight && calculatedWidth <= maxWidth && calculatedHeight <= maxHeight) {
            sizes.push({ width: calculatedWidth, height: calculatedHeight });
            this.element().find('[data-action="set-resolution"]').append(`<option value="${calculatedWidth}x${calculatedHeight}">${this.engine.string('Windowed')} ${calculatedWidth}x${calculatedHeight}</option>`);
          }
        }

        this.element().find('[data-action="set-resolution"]').append(`<option value="fullscreen">${this.engine.string('FullScreen')}</option>`);

        const resolution = this.listedResolution(this.engine.preference('Resolution') as string, sizes);

        this.changeWindowResolution(bridge, resolution);

        this.element().find('[data-action="set-resolution"]').change((event: Event) => {
          const size = (event.target as HTMLSelectElement).value;
          this.changeWindowResolution(bridge, size);
        });

        this.element().find('[data-action="set-resolution"]').value(resolution);
      } else {
        this.element().find('[data-settings="resolution"]').hide();
      }
    });

    bridge.on('resize-reply', (args: unknown) => {
      const { width, height, fullscreen } = args as { width: number; height: number; fullscreen: boolean };

      if (fullscreen) {
        this.engine.preference('Resolution', 'fullscreen');
      } else {
        this.engine.preference('Resolution', `${width}x${height}`);
      }
    });
  }

  /**
   * The resolution to open the window at: the Resolution preference when the
   * list offers it, or else the largest listed size that fits inside it (a
   * Resolution of '800x600' with a 16:9 AspectRatio opens at 768x432), so
   * the window always has the game's shape.
   */
  listedResolution(preferred: string, sizes: Array<{ width: number; height: number }>): string {
    const listed = sizes.map(({ width, height }) => `${width}x${height}`);

    if (preferred === 'fullscreen' || listed.includes(preferred) || sizes.length === 0) {
      return preferred;
    }

    const [preferredWidth, preferredHeight] = String(preferred).split('x').map((value) => parseInt(value));
    const fitting = sizes.filter(({ width, height }) => width <= preferredWidth && height <= preferredHeight);
    const size = fitting.length > 0 ? fitting[fitting.length - 1] : sizes[0];

    return `${size.width}x${size.height}`;
  }

  changeWindowResolution(bridge: DesktopBridge, resolution: string): void {
    if (resolution) {
      if (resolution === 'fullscreen') {
        bridge.send('resize-request', {
          fullscreen: true,
        });
      } else if (resolution.indexOf('x') > -1) {
        const [width, height] = resolution.split('x');
        bridge.send('resize-request', {
          width: parseInt(width),
          height: parseInt(height),
          fullscreen: false,
        });
      }
    }
  }

  /**
   * Build the controls that depend on the game's settings (the language list,
   * the desktop window sizes) once the game has started, then show the
   * player's preferences on them.
   */
  setUpControls(): void {
    if (this.engine.setting('MultiLanguage') === true) {
      this.content('wrapper').html(`
        <select data-action="set-language" data-content="language-selector" aria-labelledby="settings-language-label">
          ${Object.keys(this.engine._script).map((language) => `<option value="${language}">${language}</option>`).join('')}
        </select>
        <span class="fas fa-sort" data-select="set-language"></span>
      `);

      // Bind Language select so that every time a language is selected, the
      // ui and game get correctly localized.
      this.content('language-selector').change(() => {
        this.engine.preference('Language', this.content('language-selector').value() as string);
        this.engine.localize();
      });

      // The language can also change elsewhere: the language selection
      // screen, or the game's own code calling localize()
      this.engine.on('didLocalize', () => {
        this.content('language-selector').value(this.engine.preference('Language') as string);
      });
    } else {
      this.content('language-settings').remove();
    }

    // Set the desktop app quit handler.
    const bridge = getDesktopBridge();

    if (Platform.desktopApp && bridge) {
      this.desktop(bridge);
    } else {
      this.element().find('[data-platform="desktop"]').remove();
    }

    this.syncControls();
  }

  /**
   * Show the player's preferences on the controls: the volumes, the text and
   * auto-play speeds and the language. The game's code can change a
   * preference at any time, so this runs every time the screen opens.
   */
  syncControls(): void {
    const volume = this.engine.preference('Volume') as Record<string, number | string>;

    for (const mediaType of Object.keys(this.engine.mediaPlayers())) {
      this.element().find(`[data-action="set-volume"][data-target="${mediaType}"]`).value(volume[Text.capitalize(mediaType)]);
    }

    // The slider is faster to the right, and the preference is the delay
    // between two letters.
    const textSpeedSlider = this.element().find('[data-action="set-text-speed"]');
    const minimumTextSpeed = parseInt(textSpeedSlider.attribute('min') || '0');
    const maximumTextSpeed = parseInt(textSpeedSlider.attribute('max') || '0');

    textSpeedSlider.value(mirrorTextSpeed(this.engine.preference('TextSpeed') as number, minimumTextSpeed, maximumTextSpeed));

    this.content('auto-play-speed-controller').value(this.engine.preference('AutoPlaySpeed') as number);

    if (this.content('language-selector').length > 0) {
      this.content('language-selector').value(this.engine.preference('Language') as string);
    }
  }

  override async onStateUpdate(property: string, oldValue: unknown, newValue: unknown): Promise<void> {
    await super.onStateUpdate(property, oldValue, newValue);

    if (property === 'open' && newValue === true) {
      this.syncControls();
    }
  }

  override didMount(): Promise<void> {
    // A settings screen added after the game started (a game can replace it)
    // sets itself up at once; the one in the page waits for the start.
    if (this.engine.global('_didInit') === true) {
      this.setUpControls();
    } else {
      this.engine.on('didInit', () => {
        this.setUpControls();
      });
    }

    // Disable audio settings in iOS since they are not supported
    if (Platform.mobile('iOS')) {
      // iOS handles the volume using the system volume, therefore there is no way to
      // handle each of the sound sources individually and as such, this is disabled.
      this.content('audio-settings').html(`<p>${this.engine.string('iOSAudioWarning')}</p>`);
    }

    const engine = this.engine;
    const clamp = (num: number, min: number, max: number) => Math.min(Math.max(num, min), max);

    this.content('auto-play-speed-controller').on('change mouseover', function(this: HTMLInputElement) {
      const value = clamp(parseInt(this.value), 0, engine.setting('MaxAutoPlaySpeed') as number);
      engine.preference('AutoPlaySpeed', value);
    });

    const autoPlayController = this.content('auto-play-speed-controller').get(0) as HTMLInputElement | undefined;

    if (autoPlayController) {
      this.engine.setting('MaxAutoPlaySpeed', parseInt(autoPlayController.max));
    }

    this.content('auto-play-speed-controller').value(this.engine.preference('AutoPlaySpeed') as number);

    return Promise.resolve();
  }

  override render(): string {
    return `
      <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
      <h2 data-string="Settings">Settings</h2>
      <div class="settings">
        <div class="settings-group">
          <div data-settings="audio" class="vertical vertical--center text--center" data-content="audio-settings">
            <h3 data-string="Audio">Audio</h3>
            <span data-string="Music" id="settings-music-volume-label">Music Volume:</span>
            <input type="range" min="0.0" max="1.0" step="0.1" data-action="set-volume" data-target="music" aria-labelledby="settings-music-volume-label">
            <span data-string="Sound" id="settings-sound-volume-label">Sound Volume:</span>
            <input type="range" min="0.0" max="1.0" step="0.1" data-action="set-volume" data-target="sound" aria-labelledby="settings-sound-volume-label">
            <span data-string="Voice" id="settings-voice-volume-label">Voice Volume:</span>
            <input type="range" min="0.0" max="1.0" step="0.1" data-action="set-volume" data-target="voice" aria-labelledby="settings-voice-volume-label">
            <span data-string="Video" id="settings-video-volume-label">Video Volume:</span>
            <input type="range" min="0.0" max="1.0" step="0.1" data-action="set-volume" data-target="video" aria-labelledby="settings-video-volume-label">
          </div>
        </div>

        <div class="settings-group">
          <div data-settings="text-speed">
            <h3 data-string="TextSpeed" id="settings-text-speed-label">Text Speed</h3>
            <input type="range" min="1" max="50" step="1" data-action="set-text-speed" aria-labelledby="settings-text-speed-label">
          </div>

          <div data-settings="auto-play-speed">
            <h3 data-string="AutoPlaySpeed" id="settings-auto-play-speed-label">Auto Play Speed</h3>
            <input type="range" min="0" max="60" step="1" data-action="set-auto-play-speed" data-content="auto-play-speed-controller" aria-labelledby="settings-auto-play-speed-label">
          </div>

          <div data-settings="language" data-content="language-settings">
            <h3 data-string="Language" id="settings-language-label">Language</h3>
            <div class="horizontal horizontal--center" data-content="wrapper"></div>
          </div>

          <div data-settings="resolution" data-platform="desktop">
            <h3 data-string="Resolution" id="settings-resolution-label">Resolution</h3>
            <div class="horizontal">
              <select data-action="set-resolution" aria-labelledby="settings-resolution-label"></select>
              <span class="fas fa-sort" data-select="set-resolution"></span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

export default SettingsScreen;
