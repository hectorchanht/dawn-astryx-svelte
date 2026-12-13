export type ThemeName = 'dawn' | 'neutral';
/** `auto` follows the OS (`prefers-color-scheme`); `dark` is the Dawn default. */
export type ThemeMode = 'dark' | 'light' | 'auto';
export interface ThemeOptions {
    theme: ThemeName;
    mode: ThemeMode;
}
export declare const DEFAULT_THEME_OPTIONS: Readonly<ThemeOptions>;
export interface DialogOptions {
    /** Close when a click lands on the backdrop (outside the dialog box). */
    closeOnBackdrop: boolean;
    /** Dialog box width (any CSS length). CSS input: `--ax-dialog-width`. */
    width: string;
}
export declare const DEFAULT_DIALOG_OPTIONS: Readonly<DialogOptions>;
export type ToastType = 'info' | 'error';
export interface ToastOptions {
    type: ToastType;
    /** Milliseconds before an auto-hiding toast closes itself. */
    autoHideDuration: number;
}
export declare const DEFAULT_TOAST_OPTIONS: Readonly<ToastOptions>;
export type TooltipPlacement = 'above' | 'below' | 'start' | 'end';
export type TooltipAlignment = 'start' | 'center' | 'end';
export interface TooltipOptions {
    placement: TooltipPlacement;
    alignment: TooltipAlignment;
    /** Milliseconds from hover/focus to show. */
    delay: number;
    /** Milliseconds from leave/blur to hide. */
    hideDelay: number;
    /** Surface max width (any CSS length). CSS input: `--ax-tooltip-max-width`. */
    maxWidth: string;
}
export declare const DEFAULT_TOOLTIP_OPTIONS: Readonly<TooltipOptions>;
export interface LayerOptions {
    /** z-index of the Selector popup. CSS input: `--ax-z-dropdown`. */
    dropdown: number;
    /** z-index of the Tooltip surface. CSS input: `--ax-z-tooltip`. */
    tooltip: number;
}
export declare const DEFAULT_LAYER_OPTIONS: Readonly<LayerOptions>;
/**
 * Inline-style value for a private custom property: the caller's explicit
 * prop wins, then the public CSS input (set on any ancestor), then the
 * default from this module — so the CSS never carries a second copy.
 */
export declare function cssInput(publicVar: string, fallback: string | number, explicit?: string | number): string;
