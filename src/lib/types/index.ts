import type TimerDisplayComponent from './../../components/timer-display';

/**
 * Generic configuration object type
 */
export type Configuration = Record<string, unknown>;

// ============================================================================
// State and History Type Registry
// ============================================================================
// These interfaces define the types for state and history values.
// External users can extend these via TypeScript declaration merging:
//
// declare module '@monogatari/core' {
//   interface StateMap {
//     myCustomState: MyCustomType;
//   }
//   interface HistoryMap {
//     myCustomHistory: MyCustomHistoryItem[];
//   }
// }
// ============================================================================

/**
 * Media state item for music, sound, and voice
 */
export interface MediaStateItem {
  statement: string;
  paused: boolean;
}

/**
 * Character history item
 */
export interface CharacterHistoryItem {
  statement: string;
  previous: string | null;
}

/**
 * Character layer history item
 */
export interface CharacterLayerHistoryItem {
  parent: string | null;
  layers: Array<{
    statement: string | null;
    previous: string | null;
  }>;
}

/**
 * Scene state item saved in sceneState history
 */
export interface SceneStateItem {
  characters: string[];
  images: string[];
  textBoxMode?: string;
}

/**
 * Label history item for jump tracking
 */
export interface LabelHistoryItem {
  label: string;
  step: number;
}

/**
 * Jump history item for tracking label jumps during revert
 */
export interface JumpHistoryItem {
  source: {
    label: string;
    step: number;
  };
  destination: {
    label: string;
    step: number;
  };
}

/**
 * What a Choice did when the game reached it: the option the player picked,
 * or `null` when every option was hidden and the game went on without it.
 * A menu shown on an NVL page also keeps that page, and how many pages the
 * NVL history held, so going back to the menu shows the page as it was.
 */
export interface ChoiceOutcomeItem {
  label: string;
  step: number;
  option: string | null;
  page?: string;
  nvlDepth?: number;

  /** The option's `Do` failed (a `jump` to a label that doesn't exist), so going back has nothing of it to undo. */
  failed?: boolean;
}

/**
 * Media type union for Play/Stop/Pause actions
 */
export type MediaType = 'music' | 'sound' | 'voice';

/**
 * State registry - maps state keys to their value types.
 * Extend this interface via declaration merging to add custom state keys.
 */
export interface StateMap {
  // Core engine state
  step: number;
  label: string;

  // Media state (Play/Stop/Pause actions)
  music: MediaStateItem[];
  sound: MediaStateItem[];
  voice: MediaStateItem[];

  // Scene/Background state
  scene: string;
  background: string;

  // Character state
  characters: string[];
  characterLayers: string[];

  // Image state
  images: string[];

  // Particles state
  particles: string;

  // Video state
  videos: string[];

  // Canvas state
  canvas: string[];

  // TextBox visibility state
  textboxHidden: boolean;

  // The choice whose picked option left its Do on screen at the choice's own
  // step (a line of dialog), or null
  answeredChoice: ChoiceOutcomeItem | null;

  // Index signature for extension and backward compatibility
  [key: string]: unknown;
}

/**
 * Media history item - can be either a statement string (from Play) or
 * an array of MediaStateItem (from Stop when stopping all media)
 */
export type MediaHistoryItem = string | MediaStateItem[];

/**
 * The copies of an image a `hide image` statement removed (the `hideImage`
 * history), so going back over it shows each of them again.
 */
export interface HideImageItem {
  /** The image's name, as in `hide image <name>`. */
  asset: string;

  /** The `show image` statement of each copy that was on screen. */
  statements: string[];
}

/**
 * What a play, pause or stop statement changed about tracks that were already
 * there, so going back past it undoes exactly that (the `mediaChanges`
 * history). Each of those statements adds one when it runs and takes its own
 * off when it's reverted.
 */
export interface MediaChangeItem {
  /** The kind of audio the statement was about. */
  type: MediaType;

  /** The track a statement named, for `play <kind> <name>` and `stop <kind> <name>`. */
  name?: string;

  /** `play <kind> <name>` on a track that was already there: the track's state item before it. */
  replaced?: MediaStateItem;

  /** `play <kind>` with no name: the names of the paused tracks it resumed. */
  resumed?: string[];

  /** `pause <kind> [<name>]`: the names of the tracks it paused. */
  paused?: string[];

  /** `stop <kind> <name>`: the state items it removed. */
  stopped?: MediaStateItem[];
}

// ============================================================================
// Globals Type Registry
// ============================================================================
// This interface defines the types for global runtime values.
// External users can extend via TypeScript declaration merging:
//
// declare module '@monogatari/core' {
//   interface GlobalsMap {
//     myCustomGlobal: MyCustomType;
//   }
// }
// ============================================================================

/**
 * Globals registry - maps global keys to their value types.
 * Extend this interface via declaration merging to add custom global keys.
 *
 * TODO: Actions should use their own fields instead of globals
 */
export interface GlobalsMap {
  // Game flow state
  playing: boolean;

  /**
   * @deprecated Each action should use its `blocking` attribute
   */
  block: boolean;

  finished_typing: boolean;
  distraction_free: boolean;
  on_splash_screen: boolean;

  // Engine internal state
  _restoring_state: boolean;
  _engine_block: boolean;

  /**
   * @deprecated Each action should use its `blocking` attribute
   */
  _executing_sub_action: boolean;

  _didSetup: boolean;
  _didBind: boolean;
  _didInit: boolean;
  _first_run: boolean;

  // Auto-play / Skip
  _auto_play_timer: ReturnType<typeof setTimeout> | (() => void) | null;
  skip: ReturnType<typeof setTimeout> | null;

  // Auto-save
  _auto_save_interval: ReturnType<typeof setInterval> | null;
  current_auto_save_slot: number;

  // Storage
  storageStructure: string;

  // Save/Load screen
  delete_slot: string | null;
  overwrite_slot: number | null;

  // Dialog log
  _log: unknown[];

  _dialog_pending_revert: boolean;
  _should_restore_nvl: boolean;

  // Scene state
  _scene_history_cleared_by_background: boolean;

  // Input modal state - timer_display is an HTMLElement with custom props
  _InputTimer: TimerDisplayComponent | null;
  _input_just_rolled_back: boolean;

  // Choice state
  _CurrentChoice: unknown[];
  _ChoiceTimer: unknown[];
  _choice_pending_rollback: boolean[];
  _choice_just_rolled_back: boolean[];

  // Conditional state
  _conditional_pending_rollback: boolean[];
  _conditional_just_rolled_back: boolean[];

  // Index signature for extension and backward compatibility
  [key: string]: unknown;
}

/**
 * History registry - maps history keys to their array element types.
 * Extend this interface via declaration merging to add custom history keys.
 */
export interface HistoryMap {
  // Core engine history
  label: LabelHistoryItem[];

  // Media history - can contain strings or state arrays (from stop all)
  music: MediaHistoryItem[];
  sound: MediaHistoryItem[];
  voice: MediaHistoryItem[];

  // Scene/Background history
  scene: string[];
  background: string[];
  sceneElements: string[][];
  sceneState: SceneStateItem[];

  // Character history
  character: CharacterHistoryItem[];
  characterLayer: CharacterLayerHistoryItem[];

  // Image history
  image: string[];

  // What each hide image removed: the statements of the copies it hid
  hideImage: HideImageItem[];

  // Particles history
  particle: string[];

  // What was showing (a `show particles` statement, or '') before each
  // show or hide particles, so going back brings it back
  particleState: string[];

  // What play, pause and stop changed about tracks already there
  mediaChanges: MediaChangeItem[];

  // Video history
  video: string[];

  // What each hide video removed: the statement of the video, or null
  hideVideo: (string | null)[];

  // Canvas history
  canvas: string[];

  // What each hide canvas removed: the statement of the canvas, or null
  hideCanvas: (string | null)[];

  // Dialog history
  nvl: string[];
  clear: string[];

  // Choice history
  choice: string[];
  choiceOutcome: ChoiceOutcomeItem[];

  // Conditional history
  conditional: string[];

  // Whether the image was unlocked ('unlock') or locked ('lock') before each
  // gallery statement; '' when the game has no gallery screen
  gallery: string[];

  // Whether the text box was hidden before each show or hide textbox
  textbox: boolean[];

  // Jump history (for tracking label jumps during revert)
  jump: JumpHistoryItem[];

  // Index signature for extension and backward compatibility
  [key: string]: unknown[];
}

/**
 * Character definition
 */
export interface Character {
  name?: string;
  color?: string;
  directory?: string;
  sprites?: Record<string, string>;
  expressions?: Record<string, string>;
  default_expression?: string;
  type_animation?: boolean;
  nvl?: boolean;
  layers?: string[];
  layer_assets?: Record<string, Record<string, string>>;

  // Legacy property names (for backwards compatibility)
  Name?: string;
  Color?: string;
  Directory?: string;
  Images?: Record<string, string>;
  Face?: string;
  Side?: Record<string, string>;
  TypeAnimation?: boolean;
}

/**
 * Error properties for FancyError display
 */
export interface FancyErrorProps {
  [key: string]: unknown;
}

/**
 * Error template for registered errors
 */
export interface ErrorTemplate {
  title: string;
  message: string;
  props: FancyErrorProps;
}

/**
 * Context object for error template interpolation
 */
export interface ErrorContext {
  [key: string]: unknown;
}

/**
 * Queued error object
 */
export interface QueuedError {
  id: string;
  title: string;
  message: string;
  props: FancyErrorProps;
}

/**
 * Button definition for menu components
 */
export interface MenuButton {
  string: string;
  icon?: string;
  element?: string;
  data?: Record<string, string>;
}

/**
 * Action application result returned by didApply.
 * The `advance` field indicates whether the game should proceed to the next statement.
 */
export interface ActionApplyResult {
  advance?: boolean;
}

/**
 * Action revert result
 */
export interface ActionRevertResult {
  advance: boolean;
  step: boolean;
}

/**
 * Action run context
 */
export interface ActionRunContext {
  advance: boolean;
}

/**
 * Action revert context
 */
export interface ActionRevertContext {
  advance: boolean;
  step: boolean;
}

/**
 * Save slot object
 */
export interface SaveSlot {
  key: string;
  value: Record<string, unknown>;
}

/**
 * Legacy save data format (v1.4.1 and earlier)
 */
export interface LegacySaveData {
  Engine?: {
    Step: number;
    Label: string;
    Scene: string;
    Song?: string;
    Sound?: string;
    Particles?: string;
    MusicHistory: string[];
    SoundHistory: string[];
    ImageHistory: string[];
    CharacterHistory: string[];
    SceneHistory: string[];
    SceneElementsHistory: string[][];
    ParticlesHistory: string[];
  };
  Show?: string;
  Storage?: Record<string, unknown>;
  game?: SaveGameData;
}

/**
 * Current save game data format
 */
export interface SaveGameData {
  state: Record<string, unknown>;
  history: Record<string, unknown[]>;
  storage: Record<string, unknown>;
}

/**
 * Audio effect configuration
 */
export interface AudioEffectConfig {
  id: string;
  description: string;
  params: string[];
  create: (audioContext: AudioContext, params: Record<string, unknown>) => AudioNode | AudioEffectResult;
}

/**
 * Complex audio effect result
 */
export interface AudioEffectResult {
  /** The node the sound goes into. */
  node: AudioNode;

  /**
   * The node the processed sound comes out of, when it isn't `node`: an
   * effect made of several nodes (a dry and a wet path) names the node they
   * join in.
   */
  output?: AudioNode;

  stop?: () => void;
  disconnect?: () => void;
}

/**
 * Audio player options
 */
export interface AudioPlayerOptions {
  outputNode?: GainNode | null;
  effects?: Record<string, Record<string, unknown>>;
  loop?: boolean;
  paused?: boolean;
  volume?: number;
}

export type Constructor<T = object> = new (...args: any[]) => T;

export * from './Action';
export * from './Component';
export * from './GameSettings';
export * from './PlayerPreferences';
export * from './Monogatari';
export * from './TypeWriterEffects';
export { FileSystemStorage } from '../FileSystemStorage';
