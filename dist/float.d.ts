import { type Placement } from '@floating-ui/dom';
export interface FloatOptions {
    placement: Placement;
    /** Space between trigger and popup, px. */
    gap: number;
    /** Space kept free along the edges of the view, px. */
    edge?: number;
}
/**
 * The one way a popup of this package is placed (Dawn canon conv-696: Floating UI).
 * Puts `popup` next to `anchor`, on the other side when there is no room, and
 * keeps it there on scroll and resize until the returned function is called.
 * `popup` must be `position: absolute; top: 0; left: 0` and displayed.
 */
export declare function floatAt(anchor: HTMLElement, popup: HTMLElement, { placement, gap, edge }: FloatOptions): () => void;
