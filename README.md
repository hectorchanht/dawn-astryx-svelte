# @dawn-studio/astryx-svelte

**Astryx for Svelte** — Dawn Studio's Svelte 5 implementation of Meta's
[Astryx](https://github.com/meta/astryx) design system (MIT), so Dawn's Svelte
fleet (OpenMusic, OpenTeacher, OpenMovies web) consumes the same visual system
as the React fleet instead of a parallel invention.

Dawn Design v1.7 ranks Astryx as Dawn's primary visual system
(`~/workspace/dawn-anatomy/Dawn-Design.md` §2). This package is the Svelte
runtime for that standard.

---

## Port strategy (decided 2026-11-28, on evidence — read before changing)

Investigation of the published `@astryxdesign/*@0.7.17` artifacts settled how
much of Astryx is separable from React:

### 1. Token / theme layer — framework-agnostic. Consumed, never translated.

`@astryxdesign/theme-neutral` ships `dist/theme.css` (30 KB): ~199 semantic CSS
custom properties (`--color-text-primary`, `--color-accent`,
`--color-background-card`, `--radius-element`, `--text-body-size`,
`--shadow-low`, `--duration-fast`, …) defined under
`@scope ([data-astryx-theme="neutral"])`, with dark/light handled by the CSS
`light-dark()` function driven by `color-scheme` (set from a `data-theme`
attribute, `prefers-color-scheme` fallback). It is plain CSS — no React, no
StyleX runtime. **This vocabulary is the single token source for both
fleets** (ONE FUNCTION ONE PATH), packaged for Dawn as
`@dawn-studio/astryx-theme`: this package does not fork, rename, or
hand-copy a single token value.

One wrinkle: `theme-neutral` declares `react` / `@astryxdesign/core` peer
dependencies (for its JS entry), and npm auto-installs peers — a bare
`npm i @astryxdesign/theme-neutral` drags React + StyleX (12 packages) into a
Svelte app's tree. So no Dawn package installs it directly. Since 0.1.1 the
themes come from **`@dawn-studio/astryx-theme`** — the Dawn fleet's single
token source (a standalone, stack-neutral CSS package that is the fleet's
only intake point for `theme-neutral`, and the home of the canonical Dawn
override layer). It is a **devDependency here**: the build
(`scripts/build-themes.mjs`) copies its built CSS onward —

- `dist/themes/neutral.css` — the upstream theme CSS, verbatim (MIT, see
  NOTICE), importable straight from this package;
- `dist/themes/dawn.css` — the Dawn theme: neutral with the scope retargeted
  to `data-astryx-theme="dawn"` plus the Dawn override layer (below), built
  by `@dawn-studio/astryx-theme`. This package keeps no override copy of
  its own.

Consumers never install the React peer chain.

### 2. Component CSS — StyleX atomic. NOT reusable; re-authored from spec.

`@astryxdesign/core/dist/astryx.css` is compiled StyleX output: hashed atomic
classes (`.x1iwu4tg`, one class per declaration) whose combinations are
computed at runtime by the React components per prop/state, plus
component-private custom properties (`--_button-fill`, `--_card-radius`).
There is no semantic class contract a Svelte template could target — reusing
it would mean reimplementing StyleX's runtime logic by hand. **Verdict: do not
import `astryx.css`.** Component styles in this package are hand-written CSS
driven by the *same semantic tokens* (§1), following each component's spec.

### 3. Component specs — the re-implementation contract.

Every Astryx component ships a `{Name}.doc.mjs` spec inside the published core
package (and via `astryx component <Name>` on the agent-first CLI): full prop
tables with types/defaults, anatomy, best practices, and per-state WCAG
requirements. Tranche-1 components below were implemented against those specs;
prop names/shapes mirror Astryx where Svelte idiom allows (Astryx's
`value`/`onChange` → Svelte `bind:value`; callback props kept as callbacks;
Astryx's string `label` prop on Button becomes the idiomatic children snippet,
with all visual variants/sizes/loading semantics preserved).

### 4. Behaviour — re-implemented natively in Svelte, modern-platform first.

Focus, keyboard, and overlay behaviour follow the specs + Modern Web Guidance:
native `<dialog>` + `showModal()` for Dialog (focus containment, Esc,
backdrop, focus return), WAI-ARIA tabs pattern with roving tabindex for Tabs,
and IME-safe Enter handling on TextInput (`isComposing` / keyCode 229 guard —
Enter that confirms a CJK candidate never submits).

### Dawn theme (the §8 slot)

`dist/themes/dawn.css` = the `@dawn-studio/astryx-theme` build of neutral +
the Dawn override layer, appended as one `@scope` block so every value
stays traceable. The overrides live in that package's
`src/dawn-overrides.css` — the single source; do not restate them here.

- **One accent (§8 Icon + Accent language):** Dawn teal mapped into the
  accent token family, contrast-verified ≥4.5:1 where the token carries
  text (tests in `@dawn-studio/astryx-theme`).
- **No Pure White:** neutral's light-mode `#ffffff` surfaces become warm
  cream `#fbf8f1`.
- **Fonts:** Figtree kept first, CJK fallbacks added.
- **Default Dark** is a usage rule, not a CSS trick: `<Theme mode="dark">` is
  the default; apps render dark first.

Dawn filters binding every component: **NO GLASS** (solid surfaces only),
**NO STRETCH** (fixed control geometry — heights/sizes are constants, labels
clamp with ellipsis inside `min-width: 0` tracks, content never resizes the
component), both themes, ≥44px touch targets at the default size.

## Tranche 1 (0.1.0)

| Component | Astryx source | Notes |
|---|---|---|
| `Button` | `Button` | variants primary/secondary/ghost/destructive; sizes sm/md/lg; `isLoading` keeps focus (aria-busy + aria-disabled, per spec) |
| `TextInput` | `TextInput` | label always rendered (visually-hidden option), description + error status, clear button, IME-safe `onEnter` |
| `Card` | `Card` | surface/border/radius/shadow from tokens, Astryx padding scale |
| `Dialog` | `Dialog` | native `<dialog>`, backdrop click + Esc close, `bind:open` |
| `Tabs` | `TabList`/`Tab` | array API, roving tabindex, arrow/Home/End keys, full ARIA wiring |
| `Switch` | `Switch` | real checkbox input with `role="switch"`, fixed 44×24 track |

## Tranche 2 (0.2.0)

| Component | Astryx source | Notes |
|---|---|---|
| `IconButton` | `IconButton` | `label` = aria-label only; icon = children snippet; variants/sizes mirror Button; `elevation` for FAB use; `tooltip` -> native title (full Tooltip available) |
| `Selector` | `Selector`/`SelectorOption` | array API (strings, option objects, dividers, sections); WAI-ARIA combobox, keyboard model, `hasClear` (value `string \| null`), `hasSearch` with live-region announcements, hidden input for `name` |
| `CheckboxInput` | `CheckboxInput` | real checkbox, `bind:checked`, `indeterminate`, fixed 20px box |
| `RadioList` | `RadioList`/`RadioListItem` | array API (Tabs precedent), fieldset/legend group, shared name |
| `TextArea` | `TextArea` | TextInput anatomy + `rows`; `maxLength` = soft grapheme counter (Intl.Segmenter, never truncates), `htmlMaxLength` = native hard limit |
| `Badge` | `Badge` | semantic variants solid, colour variants tinted; `label` string or children; string label also set as `title` |
| `Toast` | `Toast` | single toast card, `bind:open`; info auto-hides 5000ms, error persists (spec defaults); `onDismiss`/`onHide(reason)`. The spec's ToastViewport/useToast queue is NOT ported — render/stack Toast directly |
| `Tooltip` | `Tooltip` | hover/focus, spec delay/hideDelay + `onOpenChange`, CSS positioning (placement/alignment). Deviation: no Layer/anchor collision flipping, no `anchorRef` sibling mode |
| `Field` | `Field` | label/description/error wrapper; group-label mode; conventional `${inputId}-desc` / `${inputId}-error` ids |
| `FormLayout` | `FormLayout` | vertical / horizontal / horizontal-labels (collapses <=480px per spec); per-field optionality (no context propagation) |

Also in 0.2.0: **Button link mode** — with `href` (and not disabled) Button
renders an `<a>` with the same variant/size classes (spec: Button `href`);
a disabled link renders a disabled `<button>`; `target`/`rel` forwarded.

Still pending: Popover, MultiSelector/ComplexSelector, Spinner (standalone),
and the async-action props (`changeAction`/`clickAction`) across fields.

## Patch 0.2.1 — native-attribute forwarding

Every form component now forwards the standard native attributes for its
underlying element, so real fields no longer need to drop back to raw HTML:

- **TextInput** — `inputmode`, `pattern`, `maxlength`, `minlength`,
  `autocapitalize`, `enterkeyhint`, `hasSpellCheck`, `hasAutoFocus`,
  `onblur`/`onfocus` (the sign-in-code set: numeric keyboard + hard cap +
  `autocomplete="one-time-code"` now works end to end).
- **TextArea** — `inputmode`, `autocapitalize`, `enterkeyhint`, `minlength`,
  `hasAutoFocus`, `onblur`/`onfocus`/`onpaste`.
- **Selector** — `form` (lands on the hidden value input), `onblur`/`onfocus`
  on the trigger.
- **CheckboxInput** — `value` (submitted form value), `form`,
  `onblur`/`onfocus`.
- **RadioList** — `form` + `onblur`/`onfocus` on every radio.
- **Switch** — `value`, `form`, `isRequired` -> `required`,
  `onblur`/`onfocus`.
- **Button** — link mode now spreads `...rest` onto the `<a>` too (was
  silently dropped when `href` was set).

Plus, on every component above, any other native attribute (`data-*`,
`aria-label`, `id`, `title`, …) flows through a `...rest` spread onto the
underlying element; attributes the component manages itself are excluded
from the spread so they can never be clobbered. Additive only — no prop
renames or removals. Proven in real Chromium: attributes land, and
`maxlength` actually caps typed input.

## Usage

```svelte
<script>
  import '@dawn-studio/astryx-svelte/themes/dawn.css';
  import { Theme, Button, TextInput, Switch } from '@dawn-studio/astryx-svelte';
  let name = $state('');
  let on = $state(true);
</script>

<Theme theme="dawn" mode="dark">
  <TextInput label="Name" bind:value={name} />
  <Switch label="Notifications" bind:checked={on} />
  <Button variant="primary" onclick={() => {}}>Save</Button>
</Theme>
```

`Theme` renders the `data-astryx-theme` / `data-theme` scope element the token
CSS keys on. Import exactly one theme CSS file (`dawn.css` **or**
`neutral.css`).

## Options

Since 0.3.0 every tunable default lives once in `src/options.ts` as a frozen
`DEFAULT_*_OPTIONS` object, exported from the package root. The components
read these objects, so reading or spreading them always gives the live
defaults. All options are additive: leaving them out keeps the 0.2.x
behaviour.

```ts
import { DEFAULT_TOAST_OPTIONS } from '@dawn-studio/astryx-svelte';
// <Toast autoHideDuration={DEFAULT_TOAST_OPTIONS.autoHideDuration * 2} … />
```

| Object | Key | Default | Set it with | Why |
|---|---|---|---|---|
| `DEFAULT_THEME_OPTIONS` | `theme` | `'dawn'` | `<Theme theme>` | Dawn is the fleet's theme; `'neutral'` is the upstream Astryx look. |
| `DEFAULT_THEME_OPTIONS` | `mode` | `'dark'` | `<Theme mode>` | Dawn renders dark first (§5). `'auto'` leaves `data-theme` off and sets `color-scheme: light dark`, so the OS preference decides. |
| `DEFAULT_DIALOG_OPTIONS` | `closeOnBackdrop` | `true` | `<Dialog closeOnBackdrop>` | Astryx spec default. Set `false` for forms that must not lose input on a stray click; Esc and the close button still close. |
| `DEFAULT_DIALOG_OPTIONS` | `width` | `'min(32rem, calc(100vw - 2rem))'` | `<Dialog width>` or CSS `--ax-dialog-width` | Fixed box width (NO STRETCH); never wider than the viewport. |
| `DEFAULT_TOAST_OPTIONS` | `type` | `'info'` | `<Toast type>` | `info` auto-hides; `error` persists until dismissed (spec). |
| `DEFAULT_TOAST_OPTIONS` | `autoHideDuration` | `5000` (ms) | `<Toast autoHideDuration>` | Astryx spec default for auto-hiding toasts. |
| `DEFAULT_TOOLTIP_OPTIONS` | `placement` | `'above'` | `<Tooltip placement>` | Spec default. |
| `DEFAULT_TOOLTIP_OPTIONS` | `alignment` | `'center'` | `<Tooltip alignment>` | Spec default. |
| `DEFAULT_TOOLTIP_OPTIONS` | `delay` | `200` (ms) | `<Tooltip delay>` | Spec: avoids flashing tooltips on a passing pointer. |
| `DEFAULT_TOOLTIP_OPTIONS` | `hideDelay` | `0` (ms) | `<Tooltip hideDelay>` | Spec: hide at once. |
| `DEFAULT_TOOLTIP_OPTIONS` | `maxWidth` | `'16rem'` | `<Tooltip maxWidth>` or CSS `--ax-tooltip-max-width` | Long tips wrap inside a fixed width (NO STRETCH). |
| `DEFAULT_LAYER_OPTIONS` | `dropdown` | `20` | CSS `--ax-z-dropdown` | z-index of the Selector popup; raise it above an app's own sticky layers. |
| `DEFAULT_LAYER_OPTIONS` | `tooltip` | `30` | CSS `--ax-z-tooltip` | z-index of the Tooltip surface; above dropdowns. |

**Precedence** for the CSS-backed options: an explicit prop wins, then the CSS
input set on any ancestor (for example `--ax-z-dropdown: 50` on your app
root), then the exported default. Dialog renders in the top layer, so it
needs no z-index.

The release guard `dawn-config-surface` (from `@dawn-studio/test-kit`) runs in
`prepublishOnly` and fails the release if a key above is missing here. Node
cannot import `.svelte` files on its own, so `npm run config-surface` loads
`scripts/svelte-node-hooks.mjs`, which compiles them for Node the way a
server-side render would; the guard then imports the real built entry
(`dist/index.js`).

## Develop

```bash
npm install
npm run build   # svelte-package src -> dist (.js + .d.ts), then dist/themes/*.css from @dawn-studio/astryx-theme
npm test        # vitest: component behaviour + token-wiring tests
npm run demo    # vite dev server for demo/ (all tranche-1 components, dark + light)
npm run demo:build
npm run config-surface   # dawn-config-surface release guard (also in prepublishOnly)
python3 scripts/seam-mutation.py   # coverage audit: breaks each seam in turn, expects a red test (clean tree only)
```

## Licence

Apache-2.0 (Dawn Studio). The shipped theme CSS derives from Meta's Astryx
(MIT) — see `NOTICE`. Component implementations are original Svelte code
written against Astryx's published specs.
