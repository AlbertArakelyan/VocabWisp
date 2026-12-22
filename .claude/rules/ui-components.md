---
paths:
  - "src/components/UI/**/*"
---

# UI Component Rules

When creating a reusable UI component (Button, Input, Select, Modal, Card, etc.):

## Location & Structure

Place it in `src/components/UI/{ComponentName}/` with two files:

```
src/components/UI/{ComponentName}/
  {ComponentName}.tsx
  types.ts
```

No `index.ts` barrel files. Import directly: `import Button from '../components/UI/Button/Button'`.

## types.ts

1. **Always extend from the root HTML element's attributes:**
   - `<button>` → `ButtonHTMLAttributes<HTMLButtonElement>`
   - `<input>` → `InputHTMLAttributes<HTMLInputElement>`
   - `<div>` → `HTMLAttributes<HTMLDivElement>`
   - `<a>` → `AnchorHTMLAttributes<HTMLAnchorElement>`
   - And so on for any root element.

2. **Extend from `PropsWithChildren` when the component renders children.** Skip it for components that don't (e.g., Input, Toggle).

3. **Naming:**
   - Props interface: `I{ComponentName}Props`
   - Union type aliases: `{ComponentName}{Prop}Type` (e.g., `ButtonVariantType`)

4. **Named exports** for all types.

## Component file

1. **Destructure custom props, spread `...rest`** onto the root HTML element.
2. **Use DaisyUI classes** for styling — map props to DaisyUI class names instead of raw Tailwind utilities.
3. **Default export** the component.

## Exception: Tables

**Never create a generic UI table component** in `components/UI/`. Tables are always context-specific. Instead, create a standalone table component for the specific use case (e.g., `WordsTable.tsx`) with native table tags (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`) styled with DaisyUI's `table` class. The component handles its own items/business logic directly or accepts items via props — no abstract row/column/cell sub-components.

## Reference

See `src/components/UI/Button/` for a complete example.
