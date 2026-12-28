import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
/**
 * The one way a popup of this package is placed (Dawn canon conv-696: Floating UI).
 * Puts `popup` next to `anchor`, on the other side when there is no room, and
 * keeps it there on scroll and resize until the returned function is called.
 * `popup` must be `position: absolute; top: 0; left: 0` and displayed.
 */
export function floatAt(anchor, popup, { placement, gap, edge = 8 }) {
    // Beside the trigger there may be no room on either side (a phone): then go above or below.
    const beside = /^(left|right)/.test(placement);
    return autoUpdate(anchor, popup, async () => {
        const { x, y } = await computePosition(anchor, popup, {
            placement,
            middleware: [
                offset(gap),
                flip({ padding: edge, crossAxis: false, fallbackAxisSideDirection: beside ? 'start' : 'none' }),
                shift({ padding: edge }),
            ],
        });
        popup.style.left = `${x}px`;
        popup.style.top = `${y}px`;
    });
}
