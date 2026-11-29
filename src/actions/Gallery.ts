import { Registry } from '@aegis-framework/pandora';

import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';

type GalleryMode = 'unlock' | 'lock';

export class Gallery extends Action {
  static override id = 'Gallery';

  mode: GalleryMode;
  asset: string;

  // Whether the image was unlocked or locked before this statement ran
  previousStatus: GalleryMode | '' = '';

  static override matchString([action]: string[]): boolean {
    return action === 'gallery';
  }

  constructor([action, mode, asset]: ['gallery', GalleryMode, string]) {
    super();
    this.mode = mode;
    this.asset = asset;
  }

  /**
   * Unlock or lock the image in every gallery screen, leaving a screen
   * whose image is already in that state as it is.
   */
  setStatus(status: GalleryMode): void {
    Registry.instances('gallery-screen', (instance: any) => {
      const unlocked: string[] = instance.state.unlocked;
      const isUnlocked = unlocked.includes(this.asset);

      if (status === 'unlock' && !isUnlocked) {
        instance.setState({ unlocked: [...unlocked, this.asset] });
      } else if (status === 'lock' && isUnlocked) {
        instance.setState({ unlocked: unlocked.filter((item: string) => item !== this.asset) });
      }
    });
  }

  override async apply(): Promise<void> {
    this.previousStatus = '';

    Registry.instances('gallery-screen', (instance: any) => {
      if (this.previousStatus === '') {
        this.previousStatus = instance.state.unlocked.includes(this.asset) ? 'unlock' : 'lock';
      }
    });

    this.setStatus(this.mode);
  }

  override async didApply(): Promise<ActionApplyResult> {
    // Whether the image was unlocked or locked before, so going back restores
    // exactly that
    this.engine.history('gallery').push(this.previousStatus);
    return { advance: true };
  }

  override async revert(): Promise<void> {
    const previousStatus = this.engine.history('gallery').pop();

    // A save from before 2.9.0 has no entry: the image is left as it is
    // rather than locking one the player may have unlocked earlier.
    if (previousStatus === 'unlock' || previousStatus === 'lock') {
      this.setStatus(previousStatus);
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default Gallery;
