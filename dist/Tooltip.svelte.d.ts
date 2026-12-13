import type { Snippet } from 'svelte';
import { type TooltipAlignment, type TooltipPlacement } from './options.js';
type $$ComponentProps = {
    content: string;
    placement?: TooltipPlacement;
    alignment?: TooltipAlignment;
    delay?: number;
    hideDelay?: number;
    /** Surface max width (CSS length); overrides the `--ax-tooltip-max-width` CSS input. */
    maxWidth?: string;
    isEnabled?: boolean;
    isDefaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    class?: string;
    children?: Snippet;
};
declare const Tooltip: import("svelte").Component<$$ComponentProps, {}, "">;
type Tooltip = ReturnType<typeof Tooltip>;
export default Tooltip;
