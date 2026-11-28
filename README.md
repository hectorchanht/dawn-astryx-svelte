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

Pending for tranche 2: CheckboxInput, RadioList, TextArea, Selector/Select,
Tooltip, Popover, Toast, Badge, Spinner (standalone), IconButton, Field/FormLayout
wrappers. See "Porting resistance" in the repo notes before picking them up.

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

## Develop

```bash
npm install
npm run build   # generates dist/themes/*.css from @astryxdesign/theme-neutral
npm test        # vitest: component behaviour + token-wiring tests
npm run demo    # vite dev server for demo/ (all tranche-1 components, dark + light)
npm run demo:build
```

## Licence

Apache-2.0 (Dawn Studio). The shipped theme CSS derives from Meta's Astryx
(MIT) — see `NOTICE`. Component implementations are original Svelte code
written against Astryx's published specs.
