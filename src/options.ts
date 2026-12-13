// Config surface (conv-458, Dawn Playbook §E): every tunable default of this
// package lives here, once, as a frozen DEFAULT_*_OPTIONS object. Components
// read these objects; nothing restates the literals. Callers can import them
// to read or spread the defaults. README `## Options` documents every key.

export type ThemeName = 'dawn' | 'neutral';
/** `auto` follows the OS (`prefers-color-scheme`); `dark` is the Dawn default. */
export type ThemeMode = 'dark' | 'light' | 'auto';

export interface ThemeOptions {
  theme: ThemeName;
  mode: ThemeMode;
}

export const DEFAULT_THEME_OPTIONS: Readonly<ThemeOptions> = Object.freeze({
  theme: 'dawn',
  mode: 'dark',
});

export interface DialogOptions {
  /** Close when a click lands on the backdrop (outside the dialog box). */
  closeOnBackdrop: boolean;
  /** Dialog box width (any CSS length). CSS input: `--ax-dialog-width`. */
  width: string;
}

export const DEFAULT_DIALOG_OPTIONS: Readonly<DialogOptions> = Object.freeze({
  closeOnBackdrop: true,
  width: 'min(32rem, calc(100vw - 2rem))',
});

export type ToastType = 'info' | 'error';

export interface ToastOptions {
  type: ToastType;
  /** Milliseconds before an auto-hiding toast closes itself. */
  autoHideDuration: number;
}

export const DEFAULT_TOAST_OPTIONS: Readonly<ToastOptions> = Object.freeze({
  type: 'info',
  autoHideDuration: 5000,
});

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

export const DEFAULT_TOOLTIP_OPTIONS: Readonly<TooltipOptions> = Object.freeze({
  placement: 'above',
  alignment: 'center',
  delay: 200,
  hideDelay: 0,
  maxWidth: '16rem',
});

export interface LayerOptions {
  /** z-index of the Selector popup. CSS input: `--ax-z-dropdown`. */
  dropdown: number;
  /** z-index of the Tooltip surface. CSS input: `--ax-z-tooltip`. */
  tooltip: number;
}

export const DEFAULT_LAYER_OPTIONS: Readonly<LayerOptions> = Object.freeze({
  dropdown: 20,
  tooltip: 30,
});

/**
 * Inline-style value for a private custom property: the caller's explicit
 * prop wins, then the public CSS input (set on any ancestor), then the
 * default from this module — so the CSS never carries a second copy.
 */
export function cssInput(publicVar: string, fallback: string | number, explicit?: string | number): string {
  return explicit !== undefined && explicit !== '' ? String(explicit) : `var(${publicVar}, ${fallback})`;
}
