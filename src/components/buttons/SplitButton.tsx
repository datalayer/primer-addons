/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * A split button: a main part that runs the current choice, and a caret
 * beside it that opens the menu of choices.
 *
 * Picking a choice in the menu makes it the current one — the main part then
 * says it and runs it. An option marked `action` runs at once when picked
 * (`onSelect`) and leaves the current choice as it was: what a menu offers
 * beside the choices, a *Clear* or a colour. The main part may be a toggle
 * (`pressed`): pressing it switches the current choice on and off.
 *
 * Primer's `ButtonGroup`, `Button`, `IconButton` and `ActionMenu`, so it wears
 * the theme in force, light and dark, and the keyboard is theirs: Enter or
 * Space on either part, the arrows in the menu, Escape closes it and gives the
 * caret the focus back. The caret says it opens a menu (`aria-haspopup`) and
 * whether it is open (`aria-expanded`).
 *
 * @module components/buttons/SplitButton
 */

import type { ElementType, ReactNode } from 'react';
import { Fragment, useState } from 'react';
import { ActionList, ActionMenu, Button, ButtonGroup, IconButton } from '@primer/react';
import { TriangleDownIcon } from '@primer/octicons-react';

/** One entry of a split button's menu. */
export type SplitButtonOption<T extends string = string> = {
  /** What it is, handed back to `onChange`, `onRun` and `onSelect`. */
  value: T;
  /** Its name, in the menu and on the main part once it is the current choice. */
  label: string;
  /** An octicon, beside its name in the menu and on the main part. */
  icon?: ElementType;
  /** Drawn before its name in the menu instead of `icon`: a colour swatch, say. */
  leadingVisual?: ReactNode;
  /** A line under its name in the menu. */
  description?: string;
  disabled?: boolean;
  /** `danger` for what cannot be undone. */
  variant?: 'default' | 'danger';
  /**
   * Runs at once when picked (`onSelect`) and never becomes the current
   * choice: a *Clear*, a colour.
   */
  action?: boolean;
  /** An action drawn as chosen (a colour in use); the choices are by `value`. */
  selected?: boolean;
  /**
   * The menu's section it sits in, its title shown above it; sections keep
   * the order they first appear in, a line between each. Without one, the
   * choices share a section and the actions another.
   */
  group?: string;
};

export type SplitButtonProps<T extends string = string> = {
  /** The menu's entries: the choices, and any actions. */
  options: readonly SplitButtonOption<T>[];
  /** The current choice, when the host holds it. */
  value?: T;
  /** The first current choice, when the button holds it; the first choice when absent. */
  defaultValue?: T;
  /** Another choice was picked in the menu. */
  onChange?: (value: T) => void;
  /**
   * A choice was picked in the menu, the current one included: a menu whose
   * picks run at once (a *New* button) runs them here.
   */
  onPick?: (value: T) => void;
  /** The main part was pressed: run the current choice. */
  onRun?: (value: T) => void;
  /** An `action` was picked in the menu. */
  onSelect?: (value: T) => void;
  /** The main part is a toggle, on when true (`aria-pressed`). */
  pressed?: boolean;
  /** The main part's words, instead of the current choice's name. */
  children?: ReactNode;
  /** What the pair is, for a screen reader (the group's name). */
  'aria-label'?: string;
  /** The caret's name; "More options" when absent. */
  menuLabel?: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'primary' | 'invisible' | 'danger';
  disabled?: boolean;
  /** The menu's alignment under the caret. */
  align?: 'start' | 'end';
  className?: string;
};

type Section<T extends string> = { key: string; title?: string; options: SplitButtonOption<T>[] };

/**
 * The menu's sections, in the order they first appear. An option without a
 * group sits with the other choices, or the other actions: a section of
 * choices is a single selection, and an action among them would read as one
 * more choice.
 */
const sectionsOf = <T extends string>(options: readonly SplitButtonOption<T>[]): Section<T>[] => {
  const sections: Section<T>[] = [];
  for (const option of options) {
    const key = option.group !== undefined ? `group:${option.group}` : option.action ? 'actions' : 'choices';
    let section = sections.find(each => each.key === key);
    if (!section) {
      section = { key, title: option.group, options: [] };
      sections.push(section);
    }
    section.options.push(option);
  }
  return sections;
};

/**
 * The main part runs the current choice; the caret opens the menu that
 * changes it.
 */
export function SplitButton<T extends string = string>({
  options,
  value,
  defaultValue,
  onChange,
  onPick,
  onRun,
  onSelect,
  pressed,
  children,
  'aria-label': ariaLabel,
  menuLabel = 'More options',
  size = 'medium',
  variant = 'default',
  disabled = false,
  align = 'end',
  className,
}: SplitButtonProps<T>) {
  const choices = options.filter(option => !option.action);
  const [held, setHeld] = useState<T | undefined>(defaultValue ?? choices[0]?.value);
  const current = value ?? held;
  const choice = choices.find(option => option.value === current);
  const [open, setOpen] = useState(false);

  const pick = (option: SplitButtonOption<T>) => {
    if (option.action) {
      onSelect?.(option.value);
      return;
    }
    if (value === undefined) {
      setHeld(option.value);
    }
    if (option.value !== current) {
      onChange?.(option.value);
    }
    onPick?.(option.value);
  };

  return (
    <ButtonGroup role="group" aria-label={ariaLabel} className={className}>
      <Button
        size={size}
        variant={variant}
        disabled={disabled || !choice}
        leadingVisual={choice?.icon}
        aria-pressed={pressed}
        onClick={() => {
          if (choice) {
            onRun?.(choice.value);
          }
        }}
      >
        {children ?? choice?.label}
      </Button>
      <ActionMenu open={open} onOpenChange={setOpen}>
        <ActionMenu.Anchor>
          <IconButton
            size={size}
            variant={variant}
            disabled={disabled}
            icon={TriangleDownIcon}
            aria-label={menuLabel}
          />
        </ActionMenu.Anchor>
        <ActionMenu.Overlay align={align}>
          <ActionList>
            {sectionsOf(options).map((section, at) => {
              const chooses = section.options.some(option => !option.action || option.selected !== undefined);
              return (
                <Fragment key={section.key}>
                  {at > 0 && <ActionList.Divider />}
                  <ActionList.Group selectionVariant={chooses ? 'single' : undefined}>
                    {section.title && <ActionList.GroupHeading>{section.title}</ActionList.GroupHeading>}
                    {section.options.map(option => {
                      const Icon = option.icon;
                      const visual = option.leadingVisual ?? (Icon ? <Icon /> : null);
                      return (
                        <ActionList.Item
                          key={option.value}
                          disabled={option.disabled}
                          variant={option.variant}
                          selected={
                            chooses
                              ? option.action
                                ? Boolean(option.selected)
                                : option.value === current
                              : undefined
                          }
                          onSelect={() => pick(option)}
                        >
                          {visual && <ActionList.LeadingVisual>{visual}</ActionList.LeadingVisual>}
                          {option.label}
                          {option.description && (
                            <ActionList.Description variant="block">{option.description}</ActionList.Description>
                          )}
                        </ActionList.Item>
                      );
                    })}
                  </ActionList.Group>
                </Fragment>
              );
            })}
          </ActionList>
        </ActionMenu.Overlay>
      </ActionMenu>
    </ButtonGroup>
  );
}

export default SplitButton;
