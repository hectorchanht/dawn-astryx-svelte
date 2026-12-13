// Config surface (conv-458, Dawn Playbook §E): every tunable default of this
// package lives here, once, as a frozen DEFAULT_*_OPTIONS object. Components
// read these objects; nothing restates the literals. Callers can import them
// to read or spread the defaults. README `## Options` documents every key.
export const DEFAULT_THEME_OPTIONS = Object.freeze({
    theme: 'dawn',
    mode: 'dark',
});
export const DEFAULT_DIALOG_OPTIONS = Object.freeze({
    closeOnBackdrop: true,
    width: 'min(32rem, calc(100vw - 2rem))',
});
export const DEFAULT_TOAST_OPTIONS = Object.freeze({
    type: 'info',
    autoHideDuration: 5000,
});
export const DEFAULT_TOOLTIP_OPTIONS = Object.freeze({
    placement: 'above',
    alignment: 'center',
    delay: 200,
    hideDelay: 0,
    maxWidth: '16rem',
});
export const DEFAULT_LAYER_OPTIONS = Object.freeze({
    dropdown: 20,
    tooltip: 30,
});
/**
 * Inline-style value for a private custom property: the caller's explicit
 * prop wins, then the public CSS input (set on any ancestor), then the
 * default from this module — so the CSS never carries a second copy.
 */
export function cssInput(publicVar, fallback, explicit) {
    return explicit !== undefined && explicit !== '' ? String(explicit) : `var(${publicVar}, ${fallback})`;
}
