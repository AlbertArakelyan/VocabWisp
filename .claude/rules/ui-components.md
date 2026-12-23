---
paths:
  - "src/components/UI/**/*"
---

# UI Component Rules

`src/components/UI/` is the app's own design system, inspired by GTK (libadwaita). Its conventions differ from the rest of `src/`.

**Before creating or changing a component here, read the `ui-component-creation` skill** (`.claude/skills/ui-component-creation/SKILL.md`). It has the full conventions. The rules that matter most:

- Use only the variants and props a component already has. Never add a variant, size or color unless the user asks.
- One flat file per component with a named `export function` and its `{ComponentName}Props` type in the same file.
- No `index.ts`. Import each component directly from its file: `import { Button } from "../components/UI/Button"`.
- Props extend the native element's: `React.ComponentProps<'button'>`. Spread the rest onto that element.
- Merge classes with `cx`, with the caller's `className` last.
- Only tokens from `src/assets/theme.css`. No raw colors, and no `dark:` or `light:` variants for colors.
- No data fetching or app logic.
- Never create a generic table component here.
