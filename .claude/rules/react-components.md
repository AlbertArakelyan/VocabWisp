---
paths:
  - "src/components/**/*"
  - "src/pages/**/*"
---

# React Component Rules

These do not apply to `src/components/UI/`, which has its own rules in `ui-components.md`.

## Declaration

Declare all React components as `const` arrow functions, not with the `function` keyword.

```tsx
// Correct
const MyComponent = () => {
  return <div>...</div>;
};

// Wrong
function MyComponent() {
  return <div>...</div>;
}
```

## Export

Use a default export at the bottom of the file, separate from the declaration.

```tsx
const MyComponent = () => {
  return <div>...</div>;
};

export default MyComponent;
```
