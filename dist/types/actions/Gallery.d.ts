import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
type GalleryMode = 'unlock' | 'lock';
export declare class Gallery extends Action {
    static id: string;
    mode: GalleryMode;
    asset: string;
    previousStatus: GalleryMode | '';
    static matchString([action]: string[]): boolean;
    constructor([action, mode, asset]: ['gallery', GalleryMode, string]);
    /**
     * Unlock or lock the image in every gallery screen, leaving a screen
     * whose image is already in that state as it is.
     */
    setStatus(status: GalleryMode): void;
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Gallery;
//# sourceMappingURL=Gallery.d.ts.map