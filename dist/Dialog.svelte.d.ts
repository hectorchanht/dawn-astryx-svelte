import type { Snippet } from 'svelte';
type $$ComponentProps = {
    open?: boolean;
    title?: string;
    /** Close on a backdrop click. Esc and the close button always close. */
    closeOnBackdrop?: boolean;
    /** Box width (CSS length); overrides the `--ax-dialog-width` CSS input. */
    width?: string;
    onOpenChange?: (open: boolean) => void;
    class?: string;
    children?: Snippet;
    footer?: Snippet;
};
declare const Dialog: import("svelte").Component<$$ComponentProps, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
