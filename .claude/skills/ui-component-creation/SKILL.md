---
name: ui-component-creation
description: Conventions for creating UI components inside src/components/UI/ — folder structure, type extension rules, and prop patterns. Follow this when creating any new reusable UI-level component (Button, Input, Modal, etc.).
user-invocable: false
---

# UI Component Creation Conventions

Follow these rules whenever creating a **UI component** — a generic, reusable, presentational component (Button, Input, Select, Modal, Card, etc.) that is not tied to a specific page or feature.

## Location

All UI components live under `src/components/UI/`.

## Folder Structure

Every UI component gets its own folder, always containing at least two files:

```
src/components/UI/
  Button/
    Button.tsx
    types.ts
  Input/
    Input.tsx
    types.ts
```

No `index.ts` barrel files. Import directly:

```ts
import Button from '../components/UI/Button/Button';
```

## types.ts Rules

### 1. Always extend from the root HTML element's attributes

The props interface must extend the native HTML attributes of the component's root element. This ensures all standard HTML props (event handlers, aria attributes, etc.) are available to consumers without manually forwarding each one.

```ts
// Root element is <button>
import { ButtonHTMLAttributes } from 'react';
export interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { ... }

// Root element is <input>
import { InputHTMLAttributes } from 'react';
export interface IInputProps extends InputHTMLAttributes<HTMLInputElement> { ... }

// Root element is <div>
import { HTMLAttributes } from 'react';
export interface ICardProps extends HTMLAttributes<HTMLDivElement> { ... }

// Root element is <a>
import { AnchorHTMLAttributes } from 'react';
export interface ILinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> { ... }
```

### 2. Extend from `PropsWithChildren` when the component renders `children`

If the component accepts children (wrapper/container components like Button, Card, Modal), extend from `PropsWithChildren`:

```ts
import { PropsWithChildren, ButtonHTMLAttributes } from 'react';

export interface IButtonProps
  extends PropsWithChildren,
    ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariantType;
}
```

If the component does **not** render children (e.g., Input, Toggle), do not include `PropsWithChildren`.

### 3. Naming conventions

- Props interface: `I{ComponentName}Props` (e.g., `IButtonProps`, `IInputProps`)
- Type aliases for prop unions: `{ComponentName}{Prop}Type` (e.g., `ButtonVariantType`, `InputSizeType`)

### 4. Export types as named exports

```ts
export type ButtonVariantType = 'primary' | 'secondary' | ...;
export interface IButtonProps extends ... { ... }
```

## Component File Rules

### 1. Spread remaining props onto the root element

Destructure custom props and spread `...rest` onto the root HTML element so that consumers can pass standard attributes (className, id, aria-*, event handlers, etc.) without the component needing to know about them.

```tsx
const Button: FC<IButtonProps> = ({
  variant = 'primary',
  children,
  className = '',
  ...rest
}) => {
  return (
    <button className={`btn btn-${variant} ${className}`} {...rest}>
      {children}
    </button>
  );
};
```

### 2. Use DaisyUI classes for styling

UI components should use DaisyUI component classes (e.g., `btn`, `btn-primary`, `input`, `modal`) rather than building styles from raw Tailwind utility classes. Map component props to DaisyUI class names.

### 3. Default export

Each component file uses a default export:

```tsx
export default Button;
```

## Exception: Tables

**Do NOT create a generic UI table component** (no `components/UI/Table/`). Tables are always context-specific — they display particular data with particular columns and logic.

Instead, create a standalone table component specific to its use case (e.g., `WordsTable.tsx`, `TopicsTable.tsx`) placed where it belongs (page-level `components/` folder or shared `components/` if reused). The component should:

- Use native HTML table tags (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`) with DaisyUI's `table` class
- Handle its own items and business logic directly, or accept items via props
- Not abstract rows/columns/cells into generic sub-components

## Reference: Button Component

See `src/components/UI/Button/` for a complete example following all of these conventions.
