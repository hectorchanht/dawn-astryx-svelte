# @dawn-studio/astryx-svelte

**[繁體中文](README.md) | [English](README.en.md)**

**Astryx for Svelte**：Dawn Studio 以 Svelte 5 實作 Meta 的
[Astryx](https://github.com/meta/astryx) design system（MIT），讓 Dawn 的 Svelte
系列產品（OpenMusic、OpenTeacher、OpenMovies web）與 React 系列共用同一套視覺系統，
而非另行發明一套平行設計。

Dawn Design v1.7 把 Astryx 列為 Dawn 的首要視覺系統
（`~/workspace/dawn-anatomy/Dawn-Design.md` §2）。本 package 是該標準的 Svelte
runtime。

---

## 移植策略（2026-11-28 依據實證決定，修改前請先閱讀）

我們檢視已發布的 `@astryxdesign/*@0.7.17` artifacts，釐清 Astryx 有多少部分可以脫離
React：

### 1. Token／theme 層：不依賴 framework。直接取用，絕不轉譯。

`@astryxdesign/theme-neutral` 附帶 `dist/theme.css`（30 KB）：約 199 個語意化 CSS
custom properties（`--color-text-primary`、`--color-accent`、
`--color-background-card`、`--radius-element`、`--text-body-size`、
`--shadow-low`、`--duration-fast` 等），定義於
`@scope ([data-astryx-theme="neutral"])` 之下；深色／淺色由 CSS 的
`light-dark()` 函數處理，並由 `color-scheme` 驅動（取自 `data-theme`
attribute，以 `prefers-color-scheme` 作 fallback）。它是純 CSS，沒有 React，也沒有
StyleX runtime。**這套詞彙是兩個系列唯一的 token 來源**
（ONE FUNCTION ONE PATH），為 Dawn 打包成
`@dawn-studio/astryx-theme`：本 package 不會 fork、改名或
人手複製任何一個 token 值。

有一點須注意：`theme-neutral` 宣告了 `react`／`@astryxdesign/core` 為 peer
dependencies（供其 JS entry 使用），而 npm 會自動安裝 peers，因此單單執行
`npm i @astryxdesign/theme-neutral` 便會把 React + StyleX（12 個 packages）拉進
Svelte app 的 dependency tree。所以沒有任何 Dawn package 會直接安裝它。自 0.1.1 起，
themes 來自 **`@dawn-studio/astryx-theme`**，即 Dawn 全系列唯一的
token 來源（一個獨立、不限 stack 的 CSS package，是全系列引入
`theme-neutral` 的唯一入口，也是正式 Dawn override 層的所在）。它在這裡是
**devDependency**：build（`scripts/build-themes.mjs`）會把它建置好的 CSS 複製過來：

- `dist/themes/neutral.css`：上游 theme CSS，一字不改（MIT，見
  NOTICE），可直接從本 package import；
- `dist/themes/dawn.css`：Dawn theme，即把 neutral 的 scope 改為
  `data-astryx-theme="dawn"`，再加上 Dawn override 層（見下文），由
  `@dawn-studio/astryx-theme` 建置。本 package 不保留任何 override
  副本。

使用者永遠不會安裝到 React 的 peer chain。

### 2. Component CSS：StyleX atomic。不可重用，須依 spec 重新編寫。

`@astryxdesign/core/dist/astryx.css` 是 StyleX 編譯後的輸出：經 hash 的 atomic
classes（`.x1iwu4tg`，每個 class 一條 declaration），其組合由 React components
在 runtime 按 prop／state 計算；另有 component 私有的 custom properties
（`--_button-fill`、`--_card-radius`）。當中沒有任何語意化 class contract 可供 Svelte
template 使用；要重用，就等於人手重寫 StyleX 的 runtime 邏輯。**結論：不要
import `astryx.css`。** 本 package 的 component styles 是人手編寫的 CSS，
由*同一套語意化 tokens*（§1）驅動，並遵循各 component 的 spec。

### 3. Component specs：重新實作的 contract。

每個 Astryx component 都在已發布的 core package 內附帶 `{Name}.doc.mjs` spec
（亦可透過 agent-first CLI 的 `astryx component <Name>` 取得）：完整的 prop
表（連 types／defaults）、anatomy、best practices，以及各 state 的 WCAG
要求。下列 tranche 1 components 均依據這些 specs 實作；
在 Svelte 慣用寫法容許的範圍內，prop 名稱及形狀與 Astryx 一致（Astryx 的
`value`／`onChange` 變成 Svelte 的 `bind:value`；callback props 維持為 callbacks；
Astryx 的 Button 以字串 `label` prop 傳入文字，這裡改用慣用的 children snippet，
並保留所有視覺 variants／sizes／loading 語意）。

### 4. 行為：以 Svelte 原生重新實作，優先採用現代平台功能。

Focus、鍵盤及 overlay 行為遵循 specs 及 Modern Web Guidance：
Dialog 使用原生 `<dialog>` + `showModal()`（focus 限制、Esc、
backdrop、focus 歸還），Tabs 使用 WAI-ARIA tabs pattern 及 roving tabindex，
TextInput 則以 IME-safe 方式處理 Enter（`isComposing`／keyCode 229 guard：
用來確認中日韓候選字的 Enter 絕不會觸發提交）。

### Dawn theme（§8 slot）

`dist/themes/dawn.css` = `@dawn-studio/astryx-theme` 對 neutral 的 build +
Dawn override 層，以單一 `@scope` block 附加於後，讓每個值
都可追溯。Overrides 存放於該 package 的
`src/dawn-overrides.css`，那是唯一來源；請勿在此重述其內容。

- **單一 accent（§8 Icon + Accent language）：** Dawn teal 對應到
  accent token family；凡 token 承載文字之處，對比度均驗證 ≥4.5:1
  （tests 在 `@dawn-studio/astryx-theme`）。
- **不用純白：** neutral 淺色模式的 `#ffffff` surfaces 改為暖
  米白色 `#fbf8f1`。
- **字型：** Figtree 維持首位，另加中日韓 fallbacks。
- **預設深色**是使用規則，而非 CSS 技巧：`<Theme mode="dark">` 是
  預設值；apps 先以深色 render。

約束每個 component 的 Dawn filters：**NO GLASS**（只用實色 surfaces）、
**NO STRETCH**（控制項幾何固定：高度／尺寸均為常數，labels
在 `min-width: 0` tracks 內以省略號截斷，內容絕不改變
component 尺寸）、兩種 themes 俱備、預設尺寸下 touch targets ≥44px。

## Tranche 1（0.1.0）

| Component | Astryx 來源 | 備註 |
|---|---|---|
| `Button` | `Button` | variants 為 primary/secondary/ghost/destructive；sizes 為 sm/md/lg；`isLoading` 時保留 focus（依 spec 使用 aria-busy + aria-disabled） |
| `TextInput` | `TextInput` | 必定 render label（可選擇視覺上隱藏）、description + error status、清除按鈕、IME-safe 的 `onEnter` |
| `Card` | `Card` | surface/border/radius/shadow 取自 tokens，採用 Astryx padding scale |
| `Dialog` | `Dialog` | 原生 `<dialog>`，點擊 backdrop 或按 Esc 關閉，`bind:open` |
| `Tabs` | `TabList`/`Tab` | array API、roving tabindex、方向鍵／Home／End 鍵、完整 ARIA 連接 |
| `Switch` | `Switch` | 真正的 checkbox input 加 `role="switch"`，固定 44×24 track |

## Tranche 2（0.2.0）

| Component | Astryx 來源 | 備註 |
|---|---|---|
| `IconButton` | `IconButton` | `label` 只作 aria-label；icon = children snippet；variants/sizes 與 Button 一致；`elevation` 供 FAB 使用；`tooltip` -> 原生 title（另有完整的 Tooltip） |
| `Selector` | `Selector`/`SelectorOption` | array API（字串、option objects、dividers、sections）；WAI-ARIA combobox、鍵盤模型、`hasClear`（value 為 `string \| null`）、`hasSearch` 連 live-region 讀出、為 `name` 而設的 hidden input；清單由 Floating UI 定位 |
| `CheckboxInput` | `CheckboxInput` | 真正的 checkbox、`bind:checked`、`indeterminate`、固定 20px 方格 |
| `RadioList` | `RadioList`/`RadioListItem` | array API（沿用 Tabs 先例）、fieldset/legend 群組、共用 name |
| `TextArea` | `TextArea` | TextInput 的 anatomy + `rows`；`maxLength` = 軟性 grapheme 計數器（Intl.Segmenter，絕不截斷），`htmlMaxLength` = 原生硬性上限 |
| `Badge` | `Badge` | 語意 variants 為實色，顏色 variants 為淡色；`label` 字串或 children；字串 label 同時設為 `title` |
| `Toast` | `Toast` | 單一 toast card，`bind:open`；info 於 5000ms 後自動隱藏，error 持續顯示（spec 預設）；`onDismiss`/`onHide(reason)`。Spec 的 ToastViewport/useToast queue 並未移植，請直接 render／堆疊 Toast |
| `Tooltip` | `Tooltip` | hover/focus、spec 的 delay/hideDelay + `onOpenChange`、由 Floating UI 定位（placement/alignment，空間不足時翻轉或平移，保持在畫面內）。偏離之處：沒有 `anchorRef` sibling 模式 |
| `Field` | `Field` | label/description/error wrapper；group-label 模式；慣用的 `${inputId}-desc` / `${inputId}-error` ids |
| `FormLayout` | `FormLayout` | vertical / horizontal / horizontal-labels（依 spec 在 <=480px 時收合）；逐個 field 設定是否選填（不經 context 傳遞） |

0.2.0 另有：**Button link 模式**。設有 `href`（且未 disabled）時，Button
會 render 成 `<a>`，並使用相同的 variant/size classes（spec：Button `href`）；
disabled 的 link 會 render 成 disabled `<button>`；`target`/`rel` 會轉發。

尚待完成：Popover、MultiSelector/ComplexSelector、Spinner（獨立版），
以及各 fields 的 async-action props（`changeAction`/`clickAction`）。

## Patch 0.2.1：轉發原生 attributes

每個表單 component 現在都會把標準的原生 attributes 轉發到其
底層 element，真實表單欄位因此無須再退回 raw HTML：

- **TextInput**：`inputmode`、`pattern`、`maxlength`、`minlength`、
  `autocapitalize`、`enterkeyhint`、`hasSpellCheck`、`hasAutoFocus`、
  `onblur`/`onfocus`（登入驗證碼所需的一組：數字鍵盤 + 硬性上限 +
  `autocomplete="one-time-code"`，現已全程可用）。
- **TextArea**：`inputmode`、`autocapitalize`、`enterkeyhint`、`minlength`、
  `hasAutoFocus`、`onblur`/`onfocus`/`onpaste`。
- **Selector**：`form`（落在 hidden value input 上），trigger 上的
  `onblur`/`onfocus`。
- **CheckboxInput**：`value`（提交的表單值）、`form`、
  `onblur`/`onfocus`。
- **RadioList**：每個 radio 均有 `form` + `onblur`/`onfocus`。
- **Switch**：`value`、`form`、`isRequired` -> `required`、
  `onblur`/`onfocus`。
- **Button**：link 模式現在亦會把 `...rest` spread 到 `<a>` 上（以往
  設有 `href` 時會無聲丟失）。

此外，上述每個 component 的任何其他原生 attribute（`data-*`、
`aria-label`、`id`、`title` 等）都會經 `...rest` spread 傳到
底層 element；由 component 自行管理的 attributes 不包括在
spread 之內，因此絕不會被覆寫。本次只有新增，沒有 prop
改名或移除。已在真實 Chromium 中驗證：attributes 確實落到 element 上，而
`maxlength` 確實限制了輸入長度。

## 用法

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

`Theme` 會 render 出 `data-astryx-theme` / `data-theme` scope element，token
CSS 即以此為 key。只 import 一個 theme CSS 檔（`dawn.css` **或**
`neutral.css`）。

## Options 選項

自 0.3.0 起，每個可調整的預設值只在 `src/options.ts` 存放一次，形式為 frozen
`DEFAULT_*_OPTIONS` object，並由 package root export。Components
會讀取這些 objects，因此讀取或 spread 它們，得到的必定是實際生效的
預設值。所有 options 均為新增性質：不傳入便維持 0.2.x 的
行為。

```ts
import { DEFAULT_TOAST_OPTIONS } from '@dawn-studio/astryx-svelte';
// <Toast autoHideDuration={DEFAULT_TOAST_OPTIONS.autoHideDuration * 2} … />
```

| Object | Key | 預設值 | 設定方法 | 原因 |
|---|---|---|---|---|
| `DEFAULT_THEME_OPTIONS` | `theme` | `'dawn'` | `<Theme theme>` | Dawn 是全系列的 theme；`'neutral'` 是上游 Astryx 的外觀。 |
| `DEFAULT_THEME_OPTIONS` | `mode` | `'dark'` | `<Theme mode>` | Dawn 先以深色 render（§5）。`'auto'` 不設 `data-theme`，並設定 `color-scheme: light dark`，由 OS 偏好決定。 |
| `DEFAULT_DIALOG_OPTIONS` | `closeOnBackdrop` | `true` | `<Dialog closeOnBackdrop>` | Astryx spec 預設。若表單不容許因誤點而遺失輸入，設為 `false`；Esc 及關閉按鈕仍可關閉。 |
| `DEFAULT_DIALOG_OPTIONS` | `width` | `'min(32rem, calc(100vw - 2rem))'` | `<Dialog width>` 或 CSS `--ax-dialog-width` | 固定方框闊度（NO STRETCH）；絕不闊於 viewport。 |
| `DEFAULT_TOAST_OPTIONS` | `type` | `'info'` | `<Toast type>` | `info` 自動隱藏；`error` 持續顯示至被關閉（spec）。 |
| `DEFAULT_TOAST_OPTIONS` | `autoHideDuration` | `5000`（ms） | `<Toast autoHideDuration>` | 自動隱藏 toasts 的 Astryx spec 預設值。 |
| `DEFAULT_TOOLTIP_OPTIONS` | `placement` | `'above'` | `<Tooltip placement>` | Spec 預設。 |
| `DEFAULT_TOOLTIP_OPTIONS` | `alignment` | `'center'` | `<Tooltip alignment>` | Spec 預設。 |
| `DEFAULT_TOOLTIP_OPTIONS` | `delay` | `200`（ms） | `<Tooltip delay>` | Spec：避免指標掠過時 tooltips 閃現。 |
| `DEFAULT_TOOLTIP_OPTIONS` | `hideDelay` | `0`（ms） | `<Tooltip hideDelay>` | Spec：立即隱藏。 |
| `DEFAULT_TOOLTIP_OPTIONS` | `maxWidth` | `'16rem'` | `<Tooltip maxWidth>` 或 CSS `--ax-tooltip-max-width` | 長提示在固定闊度內換行（NO STRETCH）。 |
| `DEFAULT_LAYER_OPTIONS` | `dropdown` | `20` | CSS `--ax-z-dropdown` | Selector popup 的 z-index；可調高至蓋過 app 本身的 sticky layers。 |
| `DEFAULT_LAYER_OPTIONS` | `tooltip` | `30` | CSS `--ax-z-tooltip` | Tooltip surface 的 z-index；在 dropdowns 之上。 |

以 CSS 為後盾的 options，其**優先次序**為：明確傳入的 prop 最優先，其次是
設於任何 ancestor 的 CSS 輸入值（例如在 app
root 設 `--ax-z-dropdown: 50`），最後是 export 的預設值。Dialog 在 top layer render，因此
不需要 z-index。

Release guard `dawn-config-surface`（來自 `@dawn-studio/test-kit`）在
`prepublishOnly` 執行；上述任何 key 若在此處缺漏，release 即告失敗。Node
本身無法 import `.svelte` 檔，因此 `npm run config-surface` 會載入
`scripts/svelte-node-hooks.mjs`，以 server-side render 的方式為 Node
編譯這些檔案；guard 隨後 import 真正建置好的 entry
（`dist/index.js`）。

## 開發

```bash
npm install
npm run build   # svelte-package src -> dist (.js + .d.ts), then dist/themes/*.css from @dawn-studio/astryx-theme
npm test        # vitest: component behaviour + token-wiring tests
npm run demo    # vite dev server for demo/ (all tranche-1 components, dark + light)
npm run demo:build
npm run config-surface   # dawn-config-surface release guard (also in prepublishOnly)
```

## 授權

Apache-2.0（Dawn Studio）。隨附的 theme CSS 衍生自 Meta 的 Astryx
（MIT），見 `NOTICE`。Component 實作均為原創 Svelte 程式碼，
依據 Astryx 已發布的 specs 編寫。
