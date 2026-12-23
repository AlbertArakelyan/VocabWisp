---
name: react-component-creation
description: Conventions for creating React components — file naming, folder structure, nesting rules, and placement in components/ vs pages/. Follow this when creating any new React component.
user-invocable: false
---

# React Component Creation Conventions

Follow these rules whenever creating a new React component in this project. UI components in `src/components/UI/` are the exception: they follow the `ui-component-creation` skill.

## Naming

All component files use **PascalCase**: `MyComponent.tsx`.

## File vs Folder Decision

**Single file** — when the component has no co-located `types.ts` and no child components, create it directly as a file — **never** wrap a lone component in a same-named folder:

```
components/MyComponent.tsx
pages/SettingsPage.tsx
```

**Folder** — when the component has types OR child components:

```
components/MyComponent/
  MyComponent.tsx
  types.ts              ← only if the component has its own types
  MyComponentChild.tsx   ← child components live next to the parent
```

Never create proxy `index.ts` files. Import directly: `import MyComponent from './MyComponent/MyComponent'`.

## Child Component Placement

Children live **next to the parent component file**, inside the parent's folder:

```
MyComponent/
  MyComponent.tsx
  MyComponentChild.tsx
  MyComponentOtherChild.tsx
```

### When a child has its own children

If a child component has **one** sub-child, that sub-child can still live flat at the root parent level:

```
MyComponent/
  MyComponent.tsx
  MyComponentChild.tsx
  MyComponentChildsChild.tsx
```

If a child component has **multiple** (3+) sub-children, that child becomes a folder:

```
MyComponent/
  MyComponent.tsx
  MyComponentChild/
    MyComponentChild.tsx
    SubChildA.tsx
    SubChildB.tsx
    SubChildC.tsx
```

This nesting can continue but **never exceed 3 levels of nested folders**. If it goes deeper, rethink the structure — something is wrong.

## Child Naming Convention

Prefer prefixing children with the parent's name when it adds clarity:

- `Settings.tsx` -> `SettingsForm.tsx`, `SettingsToggle.tsx`
- `WordList.tsx` -> `WordListItem.tsx`, `WordListHeader.tsx`

But stay flexible — if the child has a clear standalone name, don't force the prefix:

- `Navbar.tsx` -> `Logo.tsx`, `Header.tsx` (no need for `NavbarLogo`)

## Where to Create Components

### Shared / reusable components -> `src/components/`

```
src/components/
  Toaster.tsx
  WordCard/
    WordCard.tsx
    types.ts
```

### Page components -> `src/pages/`

Page components represent routes. When a page is simple (no children, no types), it's a single file:

```
src/pages/SettingsPage.tsx
```

When a page has child components, it becomes a folder. Page-specific children go inside a `components/` subfolder:

```
src/pages/SettingsPage/
  SettingsPage.tsx
  types.ts                              ← if the page has types
  components/
    SettingsNotificationForm.tsx
    SettingsIntervalSlider.tsx
```

The `components/` subfolder inside a page folder is **required** — page children don't sit directly next to the page file. This distinguishes page-level files (types, etc.) from UI sub-components.

The same nesting rules apply inside `pages/*/components/` — a child can become a folder if it has its own children or types, following the same conventions described above.

## Summary Checklist

Before creating a component, decide:

1. **Where?** Shared -> `src/components/`. Page-specific -> `src/pages/<PageName>/components/`.
2. **File or folder?** No types and no children -> single `.tsx` file directly in the directory (do NOT create a folder wrapping a lone component). Otherwise -> folder with same name.
3. **Children placement?** Next to parent inside its folder. Page children inside `components/` subfolder.
4. **Naming?** PascalCase. Prefix children with parent name when it helps, skip when redundant.
5. **Nesting depth?** Max 3 levels of folders. If deeper, restructure.
6. **Import** directly from the component file. No proxy `index.ts` files.
