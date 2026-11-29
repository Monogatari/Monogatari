import { ActionApplyResult, ActionInstance, ActionRevertResult, MediaChangeItem, MediaStateItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
import AudioPlayer from './../lib/AudioPlayer';
import { fadeSeconds, MEDIA_TYPES, mediaKeyOf } from './Play';

export class Stop extends Action {
  static override id = 'Stop';

  static override matchString([action]: string[]): boolean {
    return action === 'stop';
  }

  type: MediaType;
  media: string | undefined;
  props: string[];
  player: any;

  /** While going back: the record of what a named stop removed, if it left one. */
  change: MediaChangeItem | null = null;

  constructor([action, type, media, ...props]: string[]) {
    super();

    this.type = type as MediaType;

    // `stop music with fade 2` names no track: it stops them all. `with` is
    // a word of the statement, not a name.
    const named = typeof media !== 'undefined' && media !== 'with';

    this.media = named ? media : undefined;
    this.props = named || typeof media === 'undefined' ? props : [media, ...props];

    if (!MEDIA_TYPES.includes(this.type)) {
      this.player = null;
    } else if (named) {
      this.player = this.engine.mediaPlayer(type, media);
    } else {
      this.player = this.engine.mediaPlayers(type);
    }
  }

  override async willApply(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      throw new Error(`"${this._statement}": "${this.type}" isn't a kind of audio. Write music, sound or voice.`);
    }

    if (this.player) {
      if (Array.isArray(this.player)) {
        for (const player of this.player) {
          player.loop = false;
        }
      } else {
        this.player.loop = false;
      }
    }
  }

  override async apply(): Promise<void> {
    // Check if the audio should have a fade time
    const fadePosition = this.props.indexOf('fade');
    const fade = fadePosition > -1 ? fadeSeconds(this.props[fadePosition + 1]) : null;

    if (Array.isArray(this.player)) {
      // Every track fades out at the same time
      if (fade !== null) {
        await Promise.all((this.player as unknown[]).map((player) => {
          // Only AudioPlayer has fadeOut, HTMLAudioElement doesn't
          return player instanceof AudioPlayer ? player.fadeOut(fade) : Promise.resolve();
        }));
      }

      for (const player of this.player) {
        this.engine.removeMediaPlayer(this.type, player.dataset.key);
      }

      return;
    }

    if (typeof this.media === 'undefined') {
      return;
    }

    // Only AudioPlayer has fadeOut, HTMLAudioElement doesn't
    if (fade !== null && this.player instanceof AudioPlayer) {
      await this.player.fadeOut(fade);
    }

    this.engine.removeMediaPlayer(this.type, this.media);
  }

  override async didApply(): Promise<ActionApplyResult> {
    const currentState = this.engine.state(this.type) as MediaStateItem[];

    if (typeof this.media !== 'undefined') {
      const stopped = currentState.filter((item: MediaStateItem) => mediaKeyOf(item.statement) === this.media);
      const remaining = currentState.filter((item: MediaStateItem) => mediaKeyOf(item.statement) !== this.media);

      (this.engine.history('mediaChanges') as MediaChangeItem[]).push({ type: this.type, name: this.media, stopped });
      this.engine.state({ [this.type]: remaining });
    } else {
      this.engine.history(this.type).push(currentState);
      this.engine.state({ [this.type]: [] });
    }

    return { advance: true };
  }

  /** Play the tracks a stop removed again, as they were: playing or paused. */
  async restore(items: MediaStateItem[]): Promise<void> {
    const promises = [];

    for (const item of items) {
      // prepareAction returns typeof Action but actually returns instance
      const action = this.engine.prepareAction(item.statement, { cycle: 'Application' }) as ActionInstance | null;

      if (action) {
        promises.push((async () => {
          await action.willApply();
          await (action as any).apply({ paused: item.paused });
          await action.didApply({ updateHistory: false, updateState: true });
        })());
      }
    }

    await Promise.all(promises);
  }

  override async revert(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      return;
    }

    const history = this.engine.history(this.type);

    if (typeof this.media !== 'undefined') {
      const changes = this.engine.history('mediaChanges') as MediaChangeItem[];
      const last = changes[changes.length - 1];

      if (typeof last === 'object' && last !== null && last.type === this.type && last.name === this.media && Array.isArray(last.stopped)) {
        this.change = last;
        await this.restore(last.stopped);
        return;
      }

      // A stop played before 2.9.0 (in a game loaded from an older save)
      // left no record: play the track's last statement again.
      for (let i = history.length - 1; i >= 0; i--) {
        const statement = history[i];

        if (typeof statement === 'string' && mediaKeyOf(statement) === this.media) {
          await this.restore([{ statement, paused: false }]);
          return;
        }
      }

      return;
    }

    const statements = history.pop();

    if (!statements || typeof statements === 'string') {
      return;
    }

    await this.restore(statements);
  }

  override async didRevert(): Promise<ActionRevertResult> {
    if (this.change !== null) {
      (this.engine.history('mediaChanges') as MediaChangeItem[]).pop();
    }

    return { advance: true, step: true };
  }
}

export default Stop;
