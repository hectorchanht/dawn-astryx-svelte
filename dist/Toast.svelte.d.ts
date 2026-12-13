import type { Snippet } from 'svelte';
import { type ToastType } from './options.js';
type $$ComponentProps = {
    body?: string;
    type?: ToastType;
    open?: boolean;
    isAutoHide?: boolean;
    autoHideDuration?: number;
    endContent?: Snippet;
    onDismiss?: (reason: 'auto' | 'manual') => void;
    onHide?: (reason: 'auto' | 'manual') => void;
    class?: string;
    children?: Snippet;
};
declare const Toast: import("svelte").Component<$$ComponentProps, {}, "open">;
type Toast = ReturnType<typeof Toast>;
export default Toast;
