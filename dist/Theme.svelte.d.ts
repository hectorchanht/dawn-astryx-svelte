import type { Snippet } from 'svelte';
import { type ThemeMode, type ThemeName } from './options.js';
type $$ComponentProps = {
    theme?: ThemeName;
    /** `auto` leaves data-theme off so the OS preference decides. */
    mode?: ThemeMode;
    class?: string;
    children?: Snippet;
};
declare const Theme: import("svelte").Component<$$ComponentProps, {}, "">;
type Theme = ReturnType<typeof Theme>;
export default Theme;
