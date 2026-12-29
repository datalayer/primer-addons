<!--
  ~ Copyright (c) 2021-2026 Datalayer, Inc.
  ~
  ~ Distributed under the terms of the Modified BSD License.
-->

# Changelog

Each version links the section of the README that documents it. The `agent` theme is documented in [The `agent` theme](https://github.com/datalayer/primer-addons/blob/main/README.md#the-agent-theme), and shown, with the accents, in the gallery's *Theme Accents* page when the gallery wears it.

## Unreleased

- `SplitButton` `onPick`: every choice picked in the menu, the current one included, for a menu whose picks run at once (a *New* button): `onChange` hears only a change, so picking the current choice ran nothing. React 18 and 19 peers again (`^18 || ^19`), as JupyterLab 4 runs React 18. Released in 1.0.69.
- `Collaborators`: who is present in a shared artifact (a document, a deck, a spreadsheet, a notebook), as a stack of overlapping avatars, each ringed in the collaborator's colour; a collaborator whose `focused` is `false` is dimmed; resting the pointer on an avatar or reaching it with the keyboard shows a card with the name and `detail` ("Slide 3", "Sheet1!B2:C4", "Cell 5"); past `max` (5) a "+N" chip opens the list of the rest; `onSelect` makes avatars buttons; `loading` draws placeholders while the list is empty. Ordered by id, and memoized on the content of the list, so a presence tick that says nothing new redraws nothing and one person moving redraws one avatar. `CollaboratorCursorLabel` is the name on a flag of the collaborator's colour, for an editor to place at a remote cursor or a selected cell. Neither depends on how presence is carried. The gallery's *Collaborators* page (`/collaborators`) shows them.
- `Notice`: standing information in a page, on the theme's `Card`: a `title` over a sentence, a `tone` (`neutral`, `accent`, `success`, `attention`, `danger`) drawn as a wash or along the leading edge (`appearance="edge"`), an octicon (`icon`), `actions`, `onClick` (the text is one button) and `onDismiss` (a cross). The gallery's *Notice* page (`/notice`) shows them. Released in 1.0.67.
- `CollapsibleCard` filters a long body: `rows` (each with the text it is found by) and `filter` put a field at the top of the body that keeps the rows having every word typed, counts them, and is cleared by its cross or Escape. `CollapsibleCardGroup` puts one field above many cards: each keeps its matching rows, a card with none is not drawn, those that match open. `FilterField` and `matchesFilter` are exported for a list that is not folded. The gallery's *Collapsible Card* page (`/collapsible-card`) shows them. Released in 1.0.66.
- `ScrollbarPlugin` (`@datalayer/primer-addons/lib/reactor`, [Scrollbars](https://github.com/datalayer/primer-addons/blob/main/README.md#scrollbars)): the discreet scrollbar as a Reactor plugin, on everything that scrolls in the page while it is on; `selector` or `global: false` narrow it. Released in 1.0.63.
- The discreet scrollbar ([Scrollbars](https://github.com/datalayer/primer-addons/blob/main/README.md#scrollbars)), one look in Chromium, Safari and Firefox, in the theme's colours: `ScrollArea`, `scrollbarSx`, `SCROLLBAR_CLASS` with `ScrollbarStyles` (`global` for every scrollbar of an application, `selector` for some), `scrollbarCss` and the `--dla-scrollbar-*` overrides. **Breaking.** `thinScrollbarSx` is `scrollbarSx`, with no alias. The date picker's time columns and the colour-mode circle's panel wear it.

## 1.0.59

3 December 2026. The layouts ([Layouts](https://github.com/datalayer/primer-addons/blob/main/README.md#layouts)): `Stack`, `Cluster`, `Center`, `Grid`, `Sidebar`, `Split`, `Switcher`, `HolyGrail` and `Masonry` (`Masonry.Item span="full"`), each a `Box` with a few props, gaps on the space scale, most following the width of what holds them. `Masonry` packs items of unequal heights at the top of the shortest column, in reading order (the elements keep the order of the items), from one `ResizeObserver` and one layout per frame; a CSS grid of the same columns before it can measure. `masonryPlacement`, `masonryColumnCount` and `masonryColumnWidth` are exported. The gallery's *Layout* page (`/layout`) shows them.

## 1.0.58

2 December 2026. `Dialog`: a modal on a frosted backdrop (the page blurred and dimmed under it) or a dim one (`backdrop="frosted" | "dim"`), named by its caller, `aria-modal`, the focus put inside on opening (`initialFocus`), kept inside and given back on closing (`restoreFocus`), closed by Escape and a press on the backdrop, `keepMounted` to stay hidden in the page while closed; portalled into the theme provider's element, the full-screen element or a given container; theme tokens only, no motion under reduced motion. Also since 1.0.57: `SplitButton`, the HoverCard and SlidingPanel opaque in every theme and portalled into the theme, Metal dark field borders, the colour-mode switch's tooltips, the gallery's Form and Sparklines pages, 13 more Fluent emojis.

## 1.0.54

- A stored theme the registry no longer has is dropped when a theme store hydrates, the store's default standing, and a stored `loop` is read as `agent` (`RENAMED_THEMES`), so a person's choice follows the renamed theme; the legacy upgrade's anonymous variant is `site-anonymous`.
- **Breaking.** The `loop` theme is the `agent` theme, with no alias: the theme id `'loop'` is `'agent'` (`ThemeVariant`, `themeConfigs.agent`, `themeTokens.agent`, the hue and palette tables, the logo's variant), and every name follows. `loopTheme` is `agentTheme`, `loopThemeStyles` is `agentThemeStyles`, `loopColors` is `agentColors` (its `loopBrand`, `loopAccent`, `loopOn`… are `agentBrand`, `agentAccent`, `agentOn`…), `loopEyes` is `agentEyes`, and the other `loop*` exports (`loopShapeVars`, `loopShadows`, `loopMotionVars`, `loopTypeVars`, `loopFontFamily`, `loopFontWeights`, `loopControlsCss`, `loopFocusRing`…) are `agent*`. The theme's custom properties are `--agent-*` (`--agent-radius-card`, `--agent-shadow-frame`, `--agent-hairline`, `--agent-motion-*`, `--agent-face-*`…). `style/loop-face.css` is `style/agent-face.css`. The tests, the stories, the gallery and the README follow; the comments no longer carry planning ids.

## 1.0.53

- The `sand`, `ivory` and `sun` themes are rounded like `loop` and `metal`: single-line controls (buttons, icon buttons, inputs, selects) as pills, cards and overlays at 20px, from one shared shape (`src/theme/themes/roundedShape.ts`) all five themes use.
- `@primer/react-brand` is no longer a dependency.

## 1.0.52

- SlidingPanel `contained`: a panel kept in its own region of a page, Escape closes it.
- Overlays opaque in every theme; the appearance menu without its theme swatches, sized to the light, dark and auto switch.
- Theme: shape tokens, contrast tested, focus ring, motion.

## 1.0.51

15 November 2026. `Toolbar` overflow, made for every host: `pinned` items never move into the "…" menu, `priority` orders who leaves first (lowest first, then the end of the line), a custom item says what it becomes in the menu with `overflow` (`{ label, icon, onSelect }` for a row, `{ render }` for a node of its own), and a menu row closes the menu once chosen. Every item is watched for its size, so a control that draws nothing until its data arrives is measured when it grows, and takes no room or gap while empty. Arrow keys, Home and End move between the controls; `variant="inline"` drops the strip's ground and border for a toolbar in the host's header; `gap` and `overflowAriaLabel`; `overflowKeys` exported. See [Toolbar overflow](https://github.com/datalayer/primer-addons/blob/main/README.md#toolbar-overflow). The gallery's *Toolbar* page narrows an editor strip and a header row to show it.

## 1.0.50

13 November 2026. `AppearanceControls` is the one appearance control: `AppearanceControlsWithStore` is merged into it and removed. It reads and writes the theme store by default (`useStore`, the shared one unless given; `applyThemeColorMode`, off); `withStore={false}` drives it from `colorMode`, `themeVariant`, `onColorModeChange` and `onThemeChange` alone, required then. `layout="inline"` draws what `AppearanceControlsWithStore` drew (a round button per theme, then the light / dark / auto switch); `stacked`, the default, is the menu's panel. The gallery's *Appearance Controls* page shows every combination. *Show preview*'s boxes are `Card`s and its toggle is Primer's `Button` with the theme's control corner; the overlay scrolls with a tiny scrollbar, now `ScrollArea` and `thinScrollbarSx` to reuse; the preview window's dots stay clear of a round corner. `CircleIcon` takes a colour role (`accent`, `success`…) in the theme's colour, any other colour as given. The gallery's square logo is larger.

## 1.0.49

12 November 2026. The appearance picker's *Show preview* also shows the chosen theme's colour palette (its roles and hues) and its accents (the theme's own and the six), in the theme and the colour mode previewed: `ThemePalettePreview`, built from `ThemePaletteSwatches` and `ThemeAccentSwatches`, which the gallery's *Color Palette* and *Theme Accents* pages now draw with too (`PaletteSwatchGrid`, `ThemeAccentPanel`, `themeAccentChoices`). The preview's sample card no longer wears the accent's ring. The gallery's sidebar scrolls on its own with a small scrollbar always shown.

## 1.0.48

31 October 2026. A new theme, `metal`: Loop's curves with a look of its own. On light, a dotted blue-grey wash, panels drawn by a line, outlined controls and a brushed filled button; on dark, a deep gradient mesh, frosted glass and a white button. Geist and Geist Mono, shipped in `style/fonts` and declared by `style/metal-face.css`. Four gradient surfaces and their glass as `--metal-*` tokens. `AppearancePlugin` takes `themesPerLine`, 6 by default. A Landing Page in the gallery, to judge a theme on.

## 1.0.47

30 October 2026. The colour palette page in two sections, *Roles* (what each theme's own design uses) and *Hues* (the names a spec or a person picks), with what `useColorPalette` gives and how to use each, also in the README. Floating panels take the theme's overlay corner: the floating toolbar, which also follows the theme's overlay ground, hairline and shadow, and the hover card's details.

## 1.0.46

30 October 2026. Twenty hue names in the palette — red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue, indigo, violet, purple, fuchsia, pink, rose, and slate, gray, stone — beside its roles (bg, primary, accent, glow, pop…), each deep on a light page and bright on a dark one, at least 3:1 against its page and panel in every theme. `paletteColorNames`, `hueNames`, `paletteRoleNames`, `resolvePaletteColor`, `usePaletteColor`, `isPaletteColorName` and `isHexColor`: a colour named by a spec follows the theme. The colour palette page shows the hues. `getColorPalette('auto')` reads light where there is no `matchMedia`.

## 1.0.42

- The body and the portal root take a theme's variables, colour and type, never a provider's layout: a `baseStyles` of `height: 100%` on the portal root — a fixed, painted layer — covered the whole page.

## 1.0.41

- The `vscode` theme: Visual Studio Code's own colours, type and shape as a theme variant, listed after the others as *VS Code*. Every token reads the editor's `--vscode-*` variable with Dark Modern and Light Modern as fallbacks, so a webview follows the colour theme in use, and changes with it, and the theme draws anywhere else. Its stylesheet carries the editor's one-pixel inset focus ring and gives JupyterLab, CodeMirror and Excalidraw the editor's colours. `vscodeColors`, `vscodeVar` and `vscodeTint` for code that needs the colours.
- The base variables carry the primitive sizes Primer's controls read (`--base-size-*`, `--borderWidth-*`, the control sizes), for a page that loads no `@primer/primitives` sheet: a text input had no border there.

- `Box` emits a reset (`all`) before what it would reset, wherever it is written: `all="unset"` written after `width` no longer undoes it.
- `Card` is drawn by this package's `Box` with the theme's variables: Primer's shadow variables, the theme's card corner, `variant` (default, subtle, inset, accent, success, attention, danger), `rounded` by the theme's shape names, `interactive`, `selected`, `dashed`, `disabled`, `accent`, and the `Card.Cover` and `Card.Footer` slots.
- Themes draw Primer's own components from their shape: `ThemeShape` gains `radiusTable`, `tableHeaderBg`, `tableHeaderFg`, `tableBorder` and `radiusOverlay` (as `--theme-radius-table`, `--theme-table-header-bg`/`-fg`, `--theme-table-border`, `--theme-radius-overlay`), Primer's values unless a theme says otherwise; `primerComponentsCss` scopes a rule for each — the `loop` theme's pills and rounder tables now come from its shape. LOOP T-17.
- `HoverCard`, `useHoverCard`, `HoverCardAnchor`, `HoverCardLayer` and `HoverCardDetails`: a shelf of small cards growing on hover, and the large card its chevron opens.
- `EntityAvatar`: the face of a person, an agent, an app or a space, drawn by the theme.
- The gallery builds in CI (`gallery` job), with entries for Card, Hover Card, Primer's components under each theme and an attached panel; its theme accents' toggle has a visible label. LOOP G-10 — [The `loop` theme](https://github.com/datalayer/primer-addons/blob/main/README.md#the-loop-theme).

## 1.0.39

- **Breaking.** The accents are the theme system's, not `loop`'s: an application's accent colours whatever theme it wears (decided 2026-10-07). `loopAccents`, `loopAccentNames`, `loopAccentVars`, `loopAccentStyles`, `LoopAccent` and `LoopAccentName` are renamed `themeAccents`, `themeAccentNames`, `themeAccentVars`, `ThemeAccent` and `ThemeAccentName`, with no alias; `themeAccentVars(name, mode)` sets everything the accent colours (what `loopAccentStyles` did, plus a checked switch, the filled button's counter, the legacy primary aliases and the icon colour) and refuses an unknown name. The custom properties `--loop-accent`, `--loop-accent-on`, `--loop-stage`, `--loop-quiet` and `--loop-stage-gradient` are now `--theme-accent`, `--theme-accent-on`, `--theme-stage`, `--theme-quiet` and `--theme-stage-gradient`, which every theme sets — its own by default, from its colours; `loop`'s are mint's, unchanged. The gallery's *Loop Theme* page is now *Theme Accents* (`/theme-accents`): the six accents in the theme and colour mode the gallery wears, beside the theme's own, and the theme's tokens read back. LOOP T-05, T-30 — [Theme accents](https://github.com/datalayer/primer-addons/blob/main/README.md#theme-accents).
- `Box` is this package's own, no longer Primer's deprecated re-export: Primer's prop names, resolved to Primer's CSS variables with no fallback, responsive values on Primer's breakpoints, pseudo-state props (`hover`, `focusVisible`…), one class per style in a stylesheet of the document or the shadow root — no styled-components. `sx` still works, read by `Box` itself in the same class as its props (Primer's `Box` is off the path: on styled-components 6 it passed `sx` on to the DOM), while call sites move to props — [`Box`](https://github.com/datalayer/primer-addons/blob/main/README.md#box).
- The theme provider sets Primer's variables no theme sets — radii, neutrals, sponsors, open and closed, the elevation shadows — at Primer's values (`primerBaseVars`), under the theme's own: every variable `Box` emits is set in every theme.
- The `loop` theme's hairline is Primer's default border (`--borderColor-default`), so a card drawn with `borderColor="border.default"` and `borderRadius="large"` is the loop card, with no `var(--loop-…, …)` fallback at the call site.

## 1.0.38

- A portable entry, `@datalayer/primer-addons/lib/theme/portable`: the nine themes as data and pure functions (`exportPortableTheme`, the token registry, the colours, the font stacks), with no Primer React, styled-components or browser global, for a native app (Datalayer Mobile) or a build script. Each `themes/*Theme.ts` now re-exports `themes/*ThemeStyles.ts` and adds the Primer theme object; `themeRegistry.ts` adds the Primer objects to `themeTokens.ts`. The public API is unchanged. MOBILE M-012a.
- The eyes of L👀P as geometry (`loopEyes`), in that entry: the web and the mobile app draw the same eyes. MOBILE M-012b.
- The build is green from npm again: Vitest inlines `@datalayer/reactor`, whose lib imports without extensions.
- 1.0.37 was tagged and never published; its changes are in this release.

## 1.0.37

- An application's own Primer wrapper, marked `data-datalayer-app-root`, is not a host page: the Datalayer provider inside it themes the portal root, so menus and dialogs drawn there have the theme's background. LOOP T-13 — [What a host may override](https://github.com/datalayer/primer-addons/blob/main/README.md#what-a-host-may-override).
- A link in a message as the theme says, `--theme-message-link`, which every theme sets: the accent, as before, or — in `loop` — plain, the colour of its words, underlined. LOOP T-06 — [Shape, shadow, type and motion](https://github.com/datalayer/primer-addons/blob/main/README.md#shape-shadow-type-and-motion).
- The page layout's panel opens at the theme's pace (`panelOpening`): from its side, by `--theme-motion-pane` and `--theme-motion-easing` — no motion in a theme that sets none, none when motion is reduced. LOOP T-10.
- Two weights through `sx` too: `loopTheme` is Primer's theme with its `fontWeights` as the theme's two — `light` and `normal` 400, `semibold` and `bold` 600 — where Primer's `semibold` drew a 500 beside them (seen on the Studio's headings and the public header). LOOP T-04, T-17.
- The rules of clean, written once in the README and held by `loopClean.test.ts` where a test can hold them. LOOP T-17 — [The rules of clean](https://github.com/datalayer/primer-addons/blob/main/README.md#the-rules-of-clean).

## 1.0.36

- The selected tab underlined in the accent: the `loop` theme sets `--underlineNav-borderColor-active` to its mint in place of Primer's coral, and `loopAccentStyles` to the application's accent, so that the Studio's tabs carry no colour beside the accent. Tested with the accents. LOOP T-14 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents).

## 1.0.35

- An application's accent as its text too: each accent has a light and a dark value as text (`LoopAccent.text`), and `loopAccentStyles` sets Primer's accent text, links, muted border and muted tint from it, so that a page wearing an application's accent keeps no mint beside it; mint's values are the theme's own, so nothing changes for it. Tested for contrast in both modes. LOOP T-18 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents).
- The `loop` theme's face, served from the page's own origin: `style/loop-face.css` declares Inter (`@fontsource-variable/inter`, now a dependency; latin and latin-ext, `font-display: swap`) and a metric-matched local fallback, `Inter Fallback`; `loopFontFamily` names both before the system face. Two weights and five sizes with one line-height each (`loopTypeScale`, `loopFontWeights`), on Primer's shorthands and its size, line-height and weight tokens; `<b>` and `<strong>` in the theme's semibold. LOOP T-04 — [Shape, shadow, type and motion](https://github.com/datalayer/primer-addons/blob/main/README.md#shape-shadow-type-and-motion).

## 1.0.34

- A provider writes nothing on the page — the body's tokens and mode, the portal root, the portal's stylesheet — before it has read whether it sits inside a themed element, so a nested provider, as an application embedded in another product's page is, never writes its theme on the host's body. LOOP T-13 — [What a host may override](https://github.com/datalayer/primer-addons/blob/main/README.md#what-a-host-may-override).

## 1.0.33

- An application's accent as everything it colours (`loopAccentStyles`): the stage and its tints, the accent fill and the one filled button, its own text on it, tested in both modes. LOOP T-05 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents).
- The documentation of the `loop` theme: its accents and how an application names one, the shape, shadow, type and motion tokens, the controls as pills, contrast as tested, what a host may override; the gallery's *Loop Theme* page. LOOP G-04 — [The `loop` theme](https://github.com/datalayer/primer-addons/blob/main/README.md#the-loop-theme).

## 1.0.32

- jsdom a dependency of the package's own, for the theme stylesheet's tests.

## 1.0.31

- A theme may carry a stylesheet of its own, scoped by the provider to its element and to the portal root, stopping at any provider nested inside, removed when the theme changes; `loop`'s controls as one family of pills — buttons, inputs, selects, segmented controls, button groups, toggles, underline tabs. LOOP T-09 — [The controls, as pills](https://github.com/datalayer/primer-addons/blob/main/README.md#the-controls-as-pills).

## 1.0.30

- `loop`: the accent's fill is the soft mint in light mode too, the button's own; a test holds the fill and the button as one pair in both modes. LOOP T-05 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents).

## 1.0.29

- `loop`: the filled button in the soft mint with dark text in light mode too, the accent's text a lighter mint (4.6 to 1); the deep mint kept for the focus ring. LOOP T-05, T-15 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents), [Contrast, as tested](https://github.com/datalayer/primer-addons/blob/main/README.md#contrast-as-tested).

## 1.0.28

- `loop`: mint as LOOP's own accent again, the soft look kept: the filled button, links and focus ring in the deep mint, 6.5 to 1 (decided 2026-10-03). LOOP T-05 — [Accents](https://github.com/datalayer/primer-addons/blob/main/README.md#accents).

## 1.0.27

- `loop`, softer: a deep-grey ink, faint hairlines, surfaces on soft shadows, rounder, titles set tight; the one filled button in the accent. LOOP T-03, T-05 — [Shape, shadow, type and motion](https://github.com/datalayer/primer-addons/blob/main/README.md#shape-shadow-type-and-motion).

## 1.0.26

- Motion as tokens every theme sets, none unless a theme says so; `loop`'s three durations and easing. LOOP T-10 — [Shape, shadow, type and motion](https://github.com/datalayer/primer-addons/blob/main/README.md#shape-shadow-type-and-motion).

## 1.0.25

- Shape as tokens every theme sets, the eight others proven unchanged; `loop`'s contrast tested, its focus ring and its motion; `loop`'s dark focus ring a mid grey, 3 to 1 around every accent. LOOP T-03, T-15, T-10 — [Shape, shadow, type and motion](https://github.com/datalayer/primer-addons/blob/main/README.md#shape-shadow-type-and-motion), [Contrast, as tested](https://github.com/datalayer/primer-addons/blob/main/README.md#contrast-as-tested).

## 1.0.24

- The `loop` theme: one soft accent, neutral everything else, with six accents and shape tokens, registered as the other themes are. LOOP T-02, T-05, T-03 in part — [The `loop` theme](https://github.com/datalayer/primer-addons/blob/main/README.md#the-loop-theme).
- Depends on reactor 1.0.4; a date picker.
