---
name: ui-component-creation
description: Full conventions for creating or changing UI primitives in src/components/UI/ (Button, Input, Modal, Toggle, Card and similar) - when to create one, file structure, naming, props and types, variants, className merging, theme tokens, dark and light mode, sizes, states, icons, accessibility, code style and checks. Follow this whenever a new reusable UI component is needed or an existing one changes.
---

# UI Component Creation

A **UI component** (UI primitive) is a generic, presentational building block that is not tied to a page or feature: a button, an input, a card, a dialog. Together they form the app's own design system, inspired by GTK (libadwaita) and built on Tailwind CSS 4.

The conventions here differ on purpose from the rest of `src/` (named exports, `function` declarations, types in the same file).

## 1. Decide if a new component is needed

1. Look through the list below. If a component covers the need, use it as it is.
2. If it only almost fits, use the closest variant it already has. **Never add a variant, size, color or prop just because it would look nice.** Extend a component only when the user asks for it or a feature can't work without it.
3. Never restyle a component from outside. The caller's `className` is for layout only (width, margin, position), not for colors, sizes or radii.
4. If the thing knows about words, topics or settings, it is not a UI component. Put it in `src/components/` or `src/pages/{PageName}/components/` and follow the `react-component-creation` skill.
5. Never create a generic table. See "Exception: tables".

### Existing components

| Component | Use it for | Own props |
| --- | --- | --- |
| `BoxedList` | Card holding rows with thin lines between them | none |
| `Row` | A row in a `BoxedList` | `title`, `subtitle`, `icon`, `value`, `suffix`, `onClick`, `disabled`, `wrap` |
| `Button` | Any button with text | `variant`: `default`, `accent`, `danger`, `flat`. `pill` |
| `Card` | Surface that groups content | none |
| `ConfirmationModal` | Confirming an action | `isOpen`, `message`, `title`, `confirmLabel`, `cancelLabel`, `confirmVariant`, `isLoading`, `onConfirm`, `onCancel` |
| `EmptyState` | Centered message when there is nothing to show | `icon`, `title`, `description`, `children` |
| `HeaderBar` | Top bar of a window | `title`, `subtitle`, `start`, `end` |
| `IconButton` | Button with only an icon | `icon`, `label`, `variant`: `flat`, `default`, `accent`. `circular`, `pressed` |
| `Input` | Single-line text or number field | `label`, `icon` |
| `Modal` | Dialog over a dimmed window | `isOpen`, `onClose` (leave out to make it impossible to close), `title`, `actions` |
| `ProgressBar` | Known progress | `value` (0 to 1), `label` |
| `Sidebar`, `SidebarRow` | Side navigation | `heading`. `label`, `subtitle`, `icon`, `selected`, `suffix`, `action` |
| `Slider`, `SliderRow` | Picking a number in a range | `value`, `onValueChange`, `min`, `max`, `step`, `label`. The row also has `title` and `valueText` |
| `Spinner` | Unknown progress | `size`: `small`, `large`. `label` |
| `Tabs` | Switching between views | `items`, `value`, `onValueChange`, `label` |
| `Textarea` | Multi-line text field. Needs an `aria-label` or a label with `htmlFor` | none |
| `Toast` | Short message. Feature code calls `showToast` from `src/lib/toast.ts` instead | `message`, `action`, `onDismiss` |
| `Toggle` | On and off switch | `checked`, `onCheckedChange`, `label` |

The files are the source of truth. When you add or change a component, update this table.

## 2. File structure

```
src/components/UI/
  cx.ts          joins class names
  Button.tsx     one component per file
  BoxedList.tsx  exports BoxedList and Row, which only make sense together
```

- One flat file per component, in PascalCase: `{ComponentName}.tsx`, with its types inside.
- Put two components in one file only when one is useless without the other (`BoxedList` and `Row`, `Sidebar` and `SidebarRow`).
- **No `index.ts`.** Never add a file that only re-exports others. Import each component directly from its file:

```ts
import { Button } from "../components/UI/Button"; // from a page
import { cx } from './cx' // from another UI component
```

- Export a type only when callers need it, like `ButtonVariant`.

## 3. Declaration

- `export function Name(...)`: a named export with the `function` keyword.
- Write the return type: `React.JSX.Element`, or `React.JSX.Element | null` if it can render nothing.
- Put a short `/** ... */` comment above the component saying what it is for, unless the name says it all.

## 4. Props and types

- Props are a `type` named `{ComponentName}Props`, in the component's file, right above the component. Not exported unless a caller needs it.
- **Always extend the native props of the element that receives the rest props**, using `React.ComponentProps<'...'>`:

```ts
type CardProps = React.ComponentProps<'div'>
type ButtonProps = React.ComponentProps<'button'> & { pill?: boolean }
type ModalProps = Omit<React.ComponentProps<'div'>, 'title'> & { title: React.ReactNode }
```

- `React.ComponentProps` already contains `children`, `className` and `ref`, so don't declare them again. In React 19 `ref` is a normal prop.
- `Omit` a native prop when the component gives it another type (`title`, `onChange`) or doesn't support it (`children` on `IconButton`).
- To wrap another component, build on its props: `React.ComponentProps<typeof Modal>`.
- Use `React.ReactNode` for content that is only displayed, and `string` when it also becomes an `aria-label` or `title`.
- No `any`.

### Naming props

| Kind | Name |
| --- | --- |
| Look | `variant`, `size` |
| Yes or no | an adjective: `disabled`, `pressed`, `selected`, `circular`. Dialogs use `isOpen` and `isLoading` |
| Controlled value | `value` with `onValueChange(value)`, `checked` with `onCheckedChange(checked)` |
| Closing | `onClose` for dialogs, `onDismiss` for toasts |
| Content at the ends | `start` and `end` for bars, `suffix` and `action` for rows |
| Icon | `icon`, of type `LucideIcon` |
| Text or accessible name | `label` |

- Give every optional look prop a default in the destructuring: `variant = 'default'`, `pill = false`.
- Buttons set `type = 'button'`, so they never submit a form by accident. A submit button passes `type="submit"`.
- Add a `/** ... */` comment to each prop that isn't obvious from its name.
- Anything with a value is controlled. The parent owns the state.
- Text fields are the exception: `Input` and `Textarea` keep the native `value` and `onChange(event)`.

### Spreading the rest

Take out the component's own props and `className`, and spread `...props` onto the native element **after** the built-in attributes, so callers can pass `id`, `aria-*`, handlers and `ref`.

`className` and `...props` normally go on the root. When a real form control sits inside a wrapper (`Input`, `Slider`), `className` goes on the wrapper and `...props` on the control. Say so in the component's comment.

A caller's prop replaces a built-in one with the same name. If the component needs its own handler as well, take the caller's out and call both.

## 5. Variants

Write variants as a plain object above the component and take the type from its keys. No extra class name libraries.

```tsx
const variants = {
  default: 'bg-fg/10 hover:bg-fg/15 active:bg-fg/30 text-fg',
  accent: 'bg-accent hover:bg-accent/90 active:bg-accent/80 text-white'
}

export type ButtonVariant = keyof typeof variants
```

- A new component starts with **no variants**. Add one only when it is asked for.
- Meanings are fixed across components: `default` is a subtle fill, `accent` is the one main action in a view, `danger` deletes or discards, `flat` has no fill until hover.

## 6. Classes

- Join classes with `cx`, and put the caller's `className` **last**.
- `cx` only joins strings. It does not resolve conflicts, so two classes for the same property (`bg-transparent bg-fg/15`) give an unpredictable result. Choose one with a condition instead.
- Split long lists into several strings, in this order: layout and size, compact density, transition, focus, disabled, conditional classes, variant, `className`.
- Write class names in full. Tailwind can't find names built from pieces, like `` `bg-${color}` ``.
- Use inline `style` only for values calculated at runtime, like the width of a progress fill.

## 7. Theme tokens

All colors, text sizes and radii come from `src/assets/theme.css`. Read that file before styling. It is the only place for raw color values.

| Token classes | Use |
| --- | --- |
| `bg-window`, `bg-view`, `bg-header`, `bg-sidebar` | Large surfaces |
| `bg-card`, `bg-dialog`, `bg-popover` | Cards, dialogs, floating things like toasts |
| `text-fg`, `text-fg-dim` | Main text, secondary text and placeholders |
| `bg-fg/5` to `bg-fg/30` | Subtle fills, hover and active |
| `border-border`, `border-separator`, `divide-separator`, `ring-separator` | Lines and outlines |
| `bg-accent`, `bg-danger`, `bg-success`, `bg-warning` | Solid fills. Text on accent and danger is `text-white` |
| `text-accent-fg`, `text-danger-fg`, `text-success-fg`, `text-warning-fg` | Colored text on normal surfaces |
| `bg-knob` | Handles of sliders and toggles |
| `text-caption` (12px), `text-compact` (13px), `text-body` (14px), `text-heading`, `text-title-4` to `text-title-1` | Text sizes. Nothing smaller than 12px |
| `rounded-button` (6px), `rounded-card`, `rounded-popover` (12px), `rounded-full` | Radii |

- No hex values and no Tailwind palette colors (`bg-blue-500`). `text-white` on solid fills and `black` with alpha for shadows and the dialog backdrop are the only exceptions.

### Dark and light mode

- Dark is the default. Light mode is `data-theme="light"` on `<html>`, set by `src/lib/theme.ts`.
- Token classes switch on their own. **Never use `dark:` or `light:` variants for colors.**
- A new color token needs a dark value in `@theme` **and** a light value in `:root[data-theme='light']`. Add one only when no existing token fits.

## 8. Look and sizes

- Controls are 34px high (`h-[34px]`), and icon buttons are 34px square. Rows are at least 50px high.
- Surfaces are flat and solid. Cards and lists have `ring-1 ring-separator` and no shadow. Only floating things (dialogs, toasts) and knobs have a soft black shadow.
- No gradients, glows, blur or pulsing.
- Controls support compact density with the `compact:` variant (`h-[34px] compact:h-7 compact:text-compact`), which is active inside `data-density="compact"`. Don't add a density prop.
- Labels are bold and in sentence case. No emoji.

## 9. States

Every interactive component has all of these:

| State | Classes |
| --- | --- |
| Hover and active | A stronger fill: `hover:bg-fg/15 active:bg-fg/30`, or `hover:bg-accent/90 active:bg-accent/80` on solid fills |
| Keyboard focus | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50`. Use `outline-offset-[-2px]` when the parent clips its content |
| Disabled | `disabled:pointer-events-none disabled:opacity-50` |
| Transition | `transition-colors duration-150`. Only a moving part, like a knob or a progress fill, may animate more |

Text fields have no hover or active fill, and their focus outline has no offset.

## 10. Icons

- Only from `lucide-react`. Take the icon as a component, not as an element: `icon?: LucideIcon`, used as `icon={Search}`.
- Rename it while destructuring (`icon: Icon`) and render `<Icon className="size-4" aria-hidden />`. The normal size is 16px.
- `Button` has no `icon` prop. Put the icon in its children: `<Button><Upload aria-hidden /> Upload CSV</Button>`.

## 11. Accessibility

- Use the right native element first: `button`, `input`, `label`, `ul`, `nav`, `header`.
- A control without visible text needs a **required** `label` prop, used as its `aria-label`. Icon-only buttons also use it as `title`.
- `Input` without a `label` needs an `aria-label` from the caller.
- Add the matching role and state where no native element fits: `role="switch"` with `aria-checked`, `role="dialog"` with `aria-modal` and `aria-labelledby`, `role="progressbar"` with its values, `role="status"` for messages.
- Everything must work with the keyboard. Dialogs close with Escape, take focus when they open and give it back when they close.
- Global text selection is off, so text fields need `select-text`.

## 12. Behavior

- UI components never call services, `invoke`, the router, `showToast` or `localStorage`. They get data through props and report through callbacks.
- Local state, refs and effects are fine for the component's own behavior, like focus. Clean up every listener.
- Keep each component to one job. Split it when it grows past that.

## 13. Code style

Files in this folder use this style: single quotes, no semicolons, 2 spaces, lines up to 100 characters, no trailing commas. Use `import type` for imports that are only types.

## Full example

```tsx
import type { LucideIcon } from 'lucide-react'
import { cx } from './cx'

const variants = {
  flat: 'bg-transparent hover:bg-fg/10 active:bg-fg/20 text-fg',
  default: 'bg-fg/10 hover:bg-fg/15 active:bg-fg/30 text-fg'
}

type IconButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  icon: LucideIcon
  /** Used for aria-label and the tooltip. Required, since there is no visible text. */
  label: string
  variant?: keyof typeof variants
}

/** Button with only an icon, for bars and rows. */
export function IconButton({
  icon: Icon,
  label,
  variant = 'flat',
  className,
  type = 'button',
  ...props
}: IconButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex size-[34px] shrink-0 items-center justify-center rounded-button select-none',
        'compact:size-7',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        className
      )}
      {...props}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  )
}
```

This is a shortened version. See `IconButton.tsx` for the real one, `Card.tsx` for the simplest component, `Toggle.tsx` for a controlled one and `Input.tsx` for one with a wrapper.

## Exception: tables

**Never create a generic table** (no `UI/Table.tsx`). Tables show particular data with particular columns and logic. Create one for the specific use case, like `WordsTable.tsx`, in the page's `components/` folder, or in `src/components/` if it is reused.

- Use native tags (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`) styled with the theme tokens, inside a `Card`.
- The table handles its own data, sorting and search, or takes its items as props.
- No generic row, column or cell components.
- It is a normal React component, so it follows the `react-component-creation` skill, not this one.

## Checklist

1. No existing component covers the need.
2. One flat file, a named `export function`, and `{ComponentName}Props` extending the native props.
3. Imported directly from its file, with no `index.ts`.
4. No variants or props that nobody asked for.
5. `cx` with `className` last, `...props` spread after the built-in attributes.
6. Only tokens, and no `dark:` or `light:` colors.
7. Hover, active, focus and disabled states all work.
8. It has an accessible name and works with the keyboard.
9. `yarn tsc` passes, and it looks right in both modes (Settings > Appearance).
10. The table of existing components in this skill is up to date.
