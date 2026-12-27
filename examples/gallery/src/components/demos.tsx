/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Demo } from './Demo';
import { AppearanceMenuDemo } from './AppearanceMenuDemo';
import { AppearanceControlsDemo } from './AppearanceControlsDemo';
import { ColorModeCircleDemo } from './ColorModeCircleDemo';
import { ThemeCircleDemo } from './ThemeCircleDemo';
import { BoxDemo } from './BoxDemo';
import { CardDemo } from './CardDemo';
import { CollapsibleCardDemo } from './CollapsibleCardDemo';
import { NoticeDemo } from './NoticeDemo';
import { PrimerDemo } from './PrimerDemo';
import { HoverCardDemo } from './HoverCardDemo';
import { EntityAvatarDemo } from './EntityAvatarDemo';
import { CloseableFlashDemo } from './CloseableFlashDemo';
import { ContentLoaderDemo } from './ContentLoaderDemo';
import { CircleIconDemo } from './CircleIconDemo';
import { ColorPaletteDemo } from './ColorPaletteDemo';
import { ColorSwatchDemo } from './ColorSwatchDemo';
import { SheetDemo } from './SheetDemo';
import { ThemeAccentsDemo } from './ThemeAccentsDemo';
import { CollaboratorPaletteDemo } from './CollaboratorPaletteDemo';
import { CollaboratorsDemo } from './CollaboratorsDemo';
import { ColorPickerDemo } from './ColorPickerDemo';
import { CalendarPickerDemo } from './CalendarPickerDemo';
import { DatePickerDemo } from './DatePickerDemo';
import { SlidingPanelDemo } from './SlidingPanelDemo';
import { SideOverlayDemo } from './SideOverlayDemo';
import { PortalOverlayDemo } from './PortalOverlayDemo';
import { DialogDemo } from './DialogDemo';
import { LayoutDemo } from './LayoutDemo';
import { SliderDemo } from './SliderDemo';
import { LogoDemo } from './LogoDemo';
import { LandingDemo } from './LandingDemo';
import { ButtonDemo } from './ButtonDemo';
import { FormDemo } from './FormDemo';
import { SplitButtonDemo } from './SplitButtonDemo';
import { ToolbarDemo } from './ToolbarDemo';
import { FloatingToolbarDemo } from './FloatingToolbarDemo';
import { TabsDemo } from './TabsDemo';
import { TruncateDemo } from './TruncateDemo';
import { ScrollbarDemo } from './ScrollbarDemo';
import { ActionButtonsDemo } from './ActionButtonsDemo';
import { LabelsDemo } from './LabelsDemo';
import { AnimatedTextDemo } from './AnimatedTextDemo';
import { ToastPanelDemo } from './ToastPanelDemo';
import { TimelineDemo } from './TimelineDemo';
import { ProgressDemo } from './ProgressDemo';
import { SparklinesDemo } from './SparklinesDemo';
import { FluentEmojiDemo } from './FluentEmojiDemo';
import { DisplayHelpersDemo, LoadingDemo } from './DisplayDemo';

export const demos: Demo[] = [
  {
    slug: 'landing',
    title: 'Landing Page',
    description: 'A hero and landing sections in the theme: choose a theme at the top right and judge it here.',
    render: () => <LandingDemo />,
  },
  {
    slug: 'button',
    title: 'Button',
    description: 'The buttons in the theme: variants, sizes, icons, states, links and groups.',
    render: () => <ButtonDemo />,
  },
  {
    slug: 'form',
    title: 'Form',
    description: "A form entry: Primer's form controls on the theme, with their captions, errors and states.",
    render: () => <FormDemo />,
  },
  {
    slug: 'split-button',
    title: 'Split Button',
    description: 'A main part that runs the current choice and a caret that opens the menu of choices: picked choices, a tool on or off, actions in titled sections, the keyboard.',
    render: () => <SplitButtonDemo />,
  },
  {
    slug: 'appearance-menu',
    title: 'Appearance Menu',
    description: 'One square that opens the whole appearance menu, bound to the shared store.',
    render: () => <AppearanceMenuDemo />,
  },
  {
    slug: 'appearance-controls',
    title: 'Appearance Controls',
    description: 'Theme and colour-mode chooser: the shared store by default (withStore={false} for your own state), stacked or inline.',
    render: () => <AppearanceControlsDemo />,
  },
  {
    slug: 'color-mode-circle',
    title: 'Color Mode Circle',
    description: 'Single circle that cycles light / dark / system color modes.',
    render: () => <ColorModeCircleDemo />,
  },
  {
    slug: 'theme-circle',
    title: 'Theme Circle',
    description: 'Single circle that cycles through the registered theme variants.',
    render: () => <ThemeCircleDemo />,
  },
  {
    slug: 'box',
    title: 'Box',
    description:
      "primer-addons' own Box: Primer's prop names (p, bg, borderColor, borderRadius, gap, gridTemplateColumns…) on the theme's tokens — Primer's CSS variables, with no fallbacks — responsive arrays, and hover and focusVisible as props. No sx.",
    render: () => <BoxDemo />,
  },
  {
    slug: 'card',
    title: 'Card',
    description:
      "primer-addons' Card on the theme's tokens: slots (Header, Cover, Image, Content, Footer, Actions), border, rounded, shadow, the variants, interactive, selected, dashed, disabled and an accent edge.",
    render: () => <CardDemo />,
  },
  {
    slug: 'collapsible-card',
    title: 'Collapsible Card',
    description:
      'A Card that folds under a header button, and its filter for a long list: CollapsibleCard with rows and a filter field over them, CollapsibleCardGroup with one field above many cards, and FilterField alone.',
    render: () => <CollapsibleCardDemo />,
  },
  {
    slug: 'notice',
    title: 'Notice',
    description:
      'Standing information in a page, on the theme\'s Card: a title, a sentence, a tone (neutral, accent, success, attention, danger) as a wash or along the leading edge, an octicon, actions and a cross.',
    render: () => <NoticeDemo />,
  },
  {
    slug: 'hover-card',
    title: 'Hover Card',
    description:
      'A small card that grows into a larger one on hover, whose chevron opens the large card: useHoverCard, HoverCardAnchor, HoverCardLayer, HoverCard and HoverCardDetails, on the theme\'s Card.',
    render: () => <HoverCardDemo />,
  },
  {
    slug: 'entity-avatar',
    title: 'Entity Avatar',
    description:
      "The face of a person, an agent, an app or a space, drawn by the theme: an image, an emoji or icon, or initials, on a tone's wash or solid colour, the page's ground or the entity's own colour — a circle for a person, the theme's corner for the rest.",
    render: () => <EntityAvatarDemo />,
  },
  {
    slug: 'primer',
    title: 'Primer',
    description:
      "Primer's own components under the selected theme: Table/DataTable, ToggleSwitch, SegmentedControl, Button, TextInput, Select, ActionMenu, Label, Token, UnderlineNav and Dialog. A theme's shape draws their corners and the table's header and hairline; switch themes to see each one's.",
    render: () => <PrimerDemo />,
  },
  {
    slug: 'closeable-flash',
    title: 'Closeable Flash',
    description: 'Dismissible flash message wrapper.',
    render: () => <CloseableFlashDemo />,
  },
  {
    slug: 'content-loader',
    title: 'Content Loader',
    description: 'Skeleton loader utility.',
    render: () => <ContentLoaderDemo />,
  },
  {
    slug: 'circle-icon',
    title: 'Circle Icon',
    description: 'Theme-aware circular icon utility.',
    render: () => <CircleIconDemo />,
  },
  {
    slug: 'color-palette',
    title: 'Color Palette',
    description: 'Primer primitive scales and semantic color tokens.',
    render: () => <ColorPaletteDemo />,
  },
  {
    slug: 'color-swatch',
    title: 'Color Swatch',
    description: 'One colour as a card: its block, its name and the value the theme gives it.',
    render: () => <ColorSwatchDemo />,
  },
  {
    slug: 'sheet',
    title: 'Sheet',
    description: 'A page on a canvas: hairline, the theme’s card corner and a sheet’s shadow.',
    render: () => <SheetDemo />,
  },
  {
    slug: 'theme-accents',
    title: 'Theme Accents',
    description:
      'The six accents an application can pick, in the theme and colour mode the gallery wears (change them with the appearance controls): the button, links, the switch and the chat bubbles all take the colour, beside the theme’s own. Below, the theme’s tokens, read back.',
    render: () => <ThemeAccentsDemo />,
  },
  {
    slug: 'sliding-panel',
    title: 'Sliding Panel',
    description: 'Directional sliding overlay (north/south/west/east) with variants and timing.',
    render: () => <SlidingPanelDemo />,
  },
  {
    slug: 'side-overlay',
    title: 'Side Overlay',
    description: 'Side-mounted overlay panel component.',
    render: () => <SideOverlayDemo />,
  },
  {
    slug: 'layout',
    title: 'Layout',
    description:
      'The page and content layouts: Stack, Cluster, Center, Grid, Sidebar, Split, Switcher and Holy Grail, most following the width of what holds them rather than the screen’s; and Masonry, cards of unequal heights packed in reading order, with a picture that arrives late and hundreds of cards.',
    render: () => <LayoutDemo />,
  },
  {
    slug: 'dialog',
    title: 'Dialog',
    description:
      "A modal over the page on a frosted backdrop (the page blurred and dimmed under it) or a dim one: a picture opened large, a chooser, and Primer's own Dialog beside them. Escape, a press outside and the close button close it; the focus stays inside while it is open and goes back when it closes.",
    render: () => <DialogDemo />,
  },
  {
    slug: 'portal-overlay',
    title: 'Portal Overlay',
    description: 'ActionMenu + AnchoredOverlay rendered via Primer portals.',
    render: () => <PortalOverlayDemo />,
  },
  {
    slug: 'collaborator-palette',
    title: 'Collaborator Palette',
    description:
      "Who is who, in colour: the theme's bright palette handed out by a stable hash.",
    render: () => <CollaboratorPaletteDemo />,
  },
  {
    slug: 'collaborators',
    title: 'Collaborators',
    description:
      'Who is present in a shared document, deck, spreadsheet or notebook: a stack of avatars ringed in each collaborator\'s colour, a card with where they are, a chip for the rest, and a flag for a remote cursor.',
    render: () => <CollaboratorsDemo />,
  },
  {
    slug: 'color-picker',
    title: 'Color Picker',
    description:
      'Saturation field, hue rail, hex entry and presets, on Primer form controls.',
    render: () => <ColorPickerDemo />,
  },
  {
    slug: 'date-picker',
    title: 'Date Picker',
    description: 'A date field with a month behind it, typed or picked.',
    render: () => <DatePickerDemo />,
  },
  {
    slug: 'calendar-picker',
    title: 'Calendar Picker',
    description: 'The month grid on its own, for a page with room to show one.',
    render: () => <CalendarPickerDemo />,
  },
  {
    slug: 'slider',
    title: 'Slider',
    description: 'Lightweight slider input component.',
    render: () => <SliderDemo />,
  },
  {
    slug: 'logos',
    title: 'Logos',
    description: 'All logo and wordmark components.',
    render: () => <LogoDemo />,
  },
  {
    slug: 'toolbar',
    title: 'Toolbar',
    description: 'One-line toolbar: what does not fit collapses into a “…” menu (pinned items, priorities, inline variant).',
    render: () => <ToolbarDemo />,
  },
  {
    slug: 'floating-toolbar',
    title: 'Floating Toolbar',
    description: 'Selection-aware floating toolbar.',
    render: () => <FloatingToolbarDemo />,
  },
  {
    slug: 'tabs',
    title: 'Tabs',
    description: 'ViewTabs over a view (icons, counts, a rule after a tab, disabled tabs, a trailing control, the arrow keys), the open tab in the address with useTabParam, RouteTabs whose tabs are routes, and a row longer than its room.',
    render: () => <TabsDemo />,
  },
  {
    slug: 'truncate',
    title: 'Truncate',
    description: "Text cut at a width with an ellipsis, the whole of it in a tooltip: inline, expandable, and with the Box's sx (container queries included).",
    render: () => <TruncateDemo />,
  },
  {
    slug: 'scrollbar',
    title: 'Scrollbar',
    description: "The discreet scrollbar, thin and in the theme's colours in every browser: ScrollArea, scrollbarSx for any Box, and ScrollbarStyles for a class, a selector or the whole application.",
    render: () => <ScrollbarDemo />,
  },
  {
    slug: 'action-buttons',
    title: 'Action Buttons',
    description: 'Copy to clipboard, a long action that spins until its promise settles, upload, and download as CSV or JSON.',
    render: () => <ActionButtonsDemo />,
  },
  {
    slug: 'labels',
    title: 'Status Labels',
    description: 'The pills that qualify an entry (alpha, admin, default, soon, or any word in a tone) and Public / Private.',
    render: () => <LabelsDemo />,
  },
  {
    slug: 'animated-text',
    title: 'Animated Text',
    description: 'A sentence whose words change in turn, in theme colours.',
    render: () => <AnimatedTextDemo />,
  },
  {
    slug: 'toast-panel',
    title: 'Toast Panel',
    description: 'The toast queue and its panel: info, success, warning, error, a detail, an action.',
    render: () => <ToastPanelDemo />,
  },
  {
    slug: 'timeline',
    title: 'Timeline',
    description: 'Steps over time, each in the colour of its status.',
    render: () => <TimelineDemo />,
  },
  {
    slug: 'progress',
    title: 'Progress',
    description: 'A progress ring, a countdown timer and a spinner bar.',
    render: () => <ProgressDemo />,
  },
  {
    slug: 'sparklines',
    title: 'Sparklines',
    description: 'A small line of numbers, still or live.',
    render: () => <SparklinesDemo />,
  },
  {
    slug: 'fluent-emoji',
    title: 'Fluent Emoji',
    description: "Microsoft's Fluent drawings of the faces offered, at any size, with the system emoji for the others.",
    render: () => <FluentEmojiDemo />,
  },
  {
    slug: 'loading',
    title: 'Loading',
    description: 'Busy dots, a centered spinner, and skeletons of an avatar and a notebook.',
    render: () => <LoadingDemo />,
  },
  {
    slug: 'display-helpers',
    title: 'Display Helpers',
    description: 'Code preview, horizontal center, visually hidden and placeholder.',
    render: () => <DisplayHelpersDemo />,
  },
];
