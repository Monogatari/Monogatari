import type { Properties } from '@aegis-framework/pandora';
import { type DesktopBridge } from '../../lib/DesktopBridge';
import ScreenComponent, { ScreenState } from '../../lib/ScreenComponent';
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
declare class SettingsScreen extends ScreenComponent<Properties, ScreenState> {
    static tag: string;
    static bind(): Promise<void>;
    desktop(bridge: DesktopBridge): void;
    /**
     * The resolution to open the window at: the Resolution preference when the
     * list offers it, or else the largest listed size that fits inside it (a
     * Resolution of '800x600' with a 16:9 AspectRatio opens at 768x432), so
     * the window always has the game's shape.
     */
    listedResolution(preferred: string, sizes: Array<{
        width: number;
        height: number;
    }>): string;
    changeWindowResolution(bridge: DesktopBridge, resolution: string): void;
    /**
     * Build the controls that depend on the game's settings (the language list,
     * the desktop window sizes) once the game has started, then show the
     * player's preferences on them.
     */
    setUpControls(): void;
    /**
     * Show the player's preferences on the controls: the volumes, the text and
     * auto-play speeds and the language. The game's code can change a
     * preference at any time, so this runs every time the screen opens.
     */
    syncControls(): void;
    onStateUpdate(property: string, oldValue: unknown, newValue: unknown): Promise<void>;
    didMount(): Promise<void>;
    render(): string;
}
export default SettingsScreen;
//# sourceMappingURL=index.d.ts.map