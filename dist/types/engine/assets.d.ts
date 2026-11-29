import { Space } from '@aegis-framework/artemis';
import type { VisualNovelEngine } from '../lib/types/Monogatari';
export declare const assets: (engine: VisualNovelEngine, type?: string | null, object?: Record<string, string> | null) => Record<string, Record<string, string>> | Record<string, string> | undefined;
export declare const asset: (engine: VisualNovelEngine, type: string, name: string, value?: string | null) => string | undefined;
export declare function audioBufferCache(engine: VisualNovelEngine, key: string): AudioBuffer | undefined;
export declare function audioBufferCache(engine: VisualNovelEngine, key: string, buffer: AudioBuffer): void;
export declare const audioBufferUncache: (engine: VisualNovelEngine, key: string) => boolean;
export declare const audioBufferClearCache: (engine: VisualNovelEngine, pattern?: string) => void;
export declare function imageCache(engine: VisualNovelEngine, key: string): HTMLImageElement | undefined;
export declare function imageCache(engine: VisualNovelEngine, key: string, image: HTMLImageElement): void;
export declare const imageUncache: (engine: VisualNovelEngine, key: string) => boolean;
export declare const imageClearCache: (engine: VisualNovelEngine, pattern?: string) => void;
export declare const clearAllCaches: (engine: VisualNovelEngine) => void;
export declare const cacheInServiceWorker: (urls: string[]) => Promise<{
    success: boolean;
    cached?: number;
    total?: number;
    error?: string;
}>;
export declare const isInServiceWorkerCache: (url: string) => Promise<boolean>;
export declare const getFromServiceWorkerCache: (url: string) => Promise<ArrayBuffer | undefined>;
export declare const serializeAudioBuffer: (buffer: AudioBuffer) => {
    channels: Float32Array[];
    sampleRate: number;
    length: number;
    numberOfChannels: number;
};
export declare const deserializeAudioBuffer: (data: {
    channels: ArrayLike<number>[];
    sampleRate: number;
    length: number;
    numberOfChannels: number;
}, audioContext: AudioContext) => AudioBuffer;
export declare const audioBufferSpace: (engine: VisualNovelEngine) => Promise<Space | null>;
export declare const isIndexedDBAvailable: (engine: VisualNovelEngine) => boolean | null;
export declare const screenshotSpace: (engine: VisualNovelEngine) => Promise<Space | null>;
export declare const storeAudioBufferPersistent: (engine: VisualNovelEngine, key: string, buffer: AudioBuffer) => Promise<void>;
export declare const getAudioBufferPersistent: (engine: VisualNovelEngine, key: string) => Promise<AudioBuffer | undefined>;
export declare const removeAudioBufferPersistent: (engine: VisualNovelEngine, key: string) => Promise<void>;
export declare const clearAudioBufferPersistent: (engine: VisualNovelEngine) => Promise<void>;
//# sourceMappingURL=assets.d.ts.map