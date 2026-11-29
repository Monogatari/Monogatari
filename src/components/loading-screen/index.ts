import type { Properties } from '@aegis-framework/pandora';

import ScreenComponent, { ScreenState } from '../../lib/ScreenComponent';

interface LoadingScreenProps extends Properties {
  max: number;
}

interface LoadingScreenState extends ScreenState {
  progress: number;
}

class LoadingScreen extends ScreenComponent<LoadingScreenProps, LoadingScreenState> {
  static override tag = 'loading-screen';

  constructor() {
    super();

    this.props = {
      max: 0,
    };

    this.state = {
      open: false,
      progress: 0,
    };
  }

  override async didMount() {
    const engine = this.engine;

    // A file that failed has finished too: it moves the bar like one that
    // loaded, so the bar reaches its end when the last file is done.
    const advance = () => this.setState({ progress: this.state.progress + 1 });

    engine.on('willPreloadAssets', () => {
      this.setProps({ max: 0 });
      this.setState({ open: true, progress: 0 });
    });

    engine.on('assetQueued', () => this.setProps({ max: this.props.max + 1 }));
    engine.on('assetLoaded', advance);
    engine.on('assetFailed', advance);
    engine.on('didPreloadAssets', () => this.setState({ open: false }));
  }

  override async onStateUpdate(property: string, oldValue: unknown, newValue: unknown) {
    super.onStateUpdate(property, oldValue, newValue);

    if (property === 'progress') {
      // Artemis' value() only writes to form fields, and <progress> isn't one,
      // so the bar's own property is set.
      const bar = this.content('progress').get(0) as HTMLProgressElement | undefined;

      if (bar) {
        bar.value = Number(newValue);
      }
    }
  }

  override async onPropsUpdate(property: string, _oldValue: unknown, newValue: unknown) {
    if (property === 'max') {
      this.content('progress').attribute('max', newValue as number);
    }
  }

  override render(): string {
    return `
      <div data-content="wrapper">
        <h2 data-string="Loading" data-content="title">Loading</h2>
        <progress value="0" max="100" data-content="progress"></progress>
        <small data-string="LoadingMessage" data-content="message">Wait while the assets are loaded.</small>
      </div>
    `;
  }
}

export default LoadingScreen;
