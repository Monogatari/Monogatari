import { ActionApplyResult, ActionRevertResult, MediaChangeItem, MediaStateItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
import type AudioPlayer from './../lib/AudioPlayer';
import { MEDIA_TYPES, mediaKeyOf } from './Play';

export class Pause extends Action {
  static override id = 'Pause';

  static override matchString([action]: string[]): boolean {
    return action === 'pause';
  }

  type: MediaType;
  media: string;
  player: any;

  /** The names of the tracks this statement paused. */
  pausedKeys: string[] = [];

  /** While going back: the record of what the statement paused, if it left one. */
  change: MediaChangeItem | null = null;

  constructor([pause, type, media]: string[]) {
    super();

    this.type = type as MediaType;
    this.media = media;

    if (!MEDIA_TYPES.includes(this.type)) {
      this.player = null;
    } else if (typeof media === 'undefined') {
      this.player = this.engine.mediaPlayers(type);
    } else {
      this.player = this.engine.mediaPlayer(type, media);
    }
  }

  /** The players the statement is about: every track of its kind, or the one it names. */
  players(): AudioPlayer[] {
    if (Array.isArray(this.player)) {
      return this.player;
    }

    return this.player ? [this.player] : [];
  }

  override async willApply(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      throw new Error(`"${this.type}" is not a kind of audio: pause takes music, sound or voice.`);
    }

    // A track that isn't playing (never played, ended or stopped) has nothing
    // to pause: the statement does nothing and the game goes on.
    if (!this.player) {
      this.engine.debug.debug(`Pause: the ${this.type} "${this.media}" isn't playing, so there is nothing to pause.`);
    }
  }

  override async apply(): Promise<void> {
    this.pausedKeys = [];

    for (const player of this.players()) {
      if (!player.paused && !player.ended) {
        player.pause();
        this.pausedKeys.push(player.dataset.key);
      }
    }
  }

  override async didApply(): Promise<ActionApplyResult> {
    const currentState = this.engine.state(this.type) as MediaStateItem[];

    (this.engine.history('mediaChanges') as MediaChangeItem[]).push({ type: this.type, paused: [...this.pausedKeys] });

    const updatedState = currentState.map((item: MediaStateItem) => {
      const key = mediaKeyOf(item.statement);

      if (typeof key === 'string' && this.pausedKeys.includes(key)) {
        return { ...item, paused: true };
      }

      return item;
    });

    this.engine.state({ [this.type]: updatedState });

    return { advance: true };
  }

  override async willRevert(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      throw new Error('Media player was not defined.');
    }

    const changes = this.engine.history('mediaChanges') as MediaChangeItem[];
    const last = changes[changes.length - 1];

    if (typeof last === 'object' && last !== null && last.type === this.type && Array.isArray(last.paused)) {
      this.change = last;
      return;
    }

    // A pause played before 2.9.0 (in a game loaded from an older save) left
    // no record: it resumes what it names, which has to be there.
    if (this.player) {
      return;
    }

    throw new Error('Media player was not defined.');
  }

  override async revert(): Promise<void> {
    const promises: Promise<void>[] = [];

    // Only the tracks this pause paused play again
    if (this.change !== null) {
      for (const key of this.change.paused ?? []) {
        const player = this.engine.mediaPlayer(this.type, key) as AudioPlayer | undefined;

        if (player && player.paused) {
          promises.push(player.play());
        }
      }
    } else {
      for (const player of this.players()) {
        promises.push(player.play());
      }
    }

    await Promise.all(promises);
  }

  override async didRevert(): Promise<ActionRevertResult> {
    const currentState = this.engine.state(this.type) as MediaStateItem[];
    const resumed = this.change?.paused;

    if (this.change !== null) {
      (this.engine.history('mediaChanges') as MediaChangeItem[]).pop();
    }

    const updatedState = currentState.map((item: MediaStateItem) => {
      const key = mediaKeyOf(item.statement);

      const matches = typeof resumed === 'undefined'
        ? this.media === undefined || key === this.media
        : typeof key === 'string' && resumed.includes(key);

      if (matches) {
        return { ...item, paused: false };
      }

      return item;
    });

    this.engine.state({ [this.type]: updatedState });

    return { advance: true, step: true };
  }
}

export default Pause;
