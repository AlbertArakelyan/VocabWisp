# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Git

- **Never commit on your own.** Only run `git commit` (or push) when the user explicitly asks for it. Make and stage changes freely, but leave committing to an explicit request.
- **Always check the current branch before committing.** Run `git rev-parse --abbrev-ref HEAD` (or `git status -b`) right before committing. The branch shown in the session-start environment snapshot is a stale point-in-time value and is often wrong by the time you commit, since the user switches branches during the session.
- **Never create a branch on your own.** Commit onto whatever branch is already checked out. Work usually happens on an issue branch named `<issue-number>-<slug>` that the user checked out before asking, so branching "to be safe" moves the commit off the branch the work belongs to. Only create a branch when the user explicitly asks for one.
- **Commit message format:** `type(scope): message`, with types like `feat`, `fix`, `style`, `doc`, `ci` and `chore`. When not committing directly to `main`, the scope is the issue number, taken from the start of the branch name: on `3-change-the-design-system`, write `feat(3): add dark mode`. On `main`, leave the scope empty: `chore(): bumped version to 0.2.1`. If a branch name has no issue number, ask for it.

## Project Overview

VocabWisp is a vocabulary learning desktop app built with **Tauri v2 + React 19 + TypeScript**. It helps users memorize new words by sending them as notifications at a chosen interval. Each notification shows a random word from the active topics; spaced repetition is planned but not implemented. It originated as a Telegram bot prototype (see `example/index.js`) and has been rebuilt as a cross-platform desktop app.

See `SPEC.md` for the full specification and development roadmap.

## Development Commands

- **Dev with Tauri shell:** `yarn tauri dev` (launches native window + Vite dev server)
- **Dev server (frontend only):** `yarn dev` (Vite on port 1420)
- **Build:** `yarn build` (runs `tsc && vite build`)
- **Production build (native):** `yarn tauri build`
- **Type check:** `tsc` (strict mode, no unused locals/params)

Package manager is **yarn** (yarn.lock present).

## Architecture

### Frontend (`src/`)

React frontend bundled with Vite. The main window's entry is `index.html` → `main.tsx` → `App.tsx`. The About window is a separate Tauri window with its own entry: `about.html` → `about.tsx`.

- **`App.tsx`** — Root component with React Router routes and the `Toaster`
- **`components/layouts/MainLayout/MainLayout.tsx`** — Header bar (open database name, Words / Settings tabs, About button) and page outlet. Loads the databases, renders pages only while one is open, and passes `IMainLayoutContext` to them through the outlet
- **`components/DatabaseCreateModal/`** — Creates a database. Shown by `MainLayout` when no database is open (then it can't be closed and also offers opening a file) and from Settings
- **`components/AboutWindow.tsx`** — Contents of the About window
- **`components/MarkdownEditor/`** — Textarea with Bold, Italic and List buttons that insert Markdown. The text changes themselves are in `lib/markdown.ts`
- **`components/MarkdownText/`** — Shows Markdown with `react-markdown`, limited to paragraphs, bold, italic and lists
- **`pages/WordsPage.tsx`** — Add vocabulary words (word/meaning/topic/description), upload words from CSV, view and toggle topics
- **`pages/WordbookPage/`** — Rename or delete a topic, and see its words in a table with search, sorting, edit and delete. A word's description opens below its row
- **`pages/SettingsPage.tsx`** — Create, open and switch databases, dark mode, notification interval (1–1440 min) and active status
- **`components/UI/`** — The app's own GTK-inspired design system, one file per component. See `.claude/skills/ui-component-creation/SKILL.md` for conventions.
- **`components/Toaster.tsx`** — Shows messages sent with `showToast` from `lib/toast.ts`
- **`services/`** — Tauri `invoke` wrappers and domain types, grouped by domain (`words`, `topics`, `databases`, `settings`), plus `windows` for opening the About window
- **`constants/app.ts`** — `APP_VERSION`, shown in the About window
- **`lib/theme.ts`** — Dark and light mode: saved in `localStorage`, applied as `data-theme` on `<html>`. Dark is the default
- **`assets/main.css`** — Tailwind CSS entry point. Loads the root `tailwind.config.ts` and `assets/theme.css`, which holds all design tokens for both modes

### Backend (`src-tauri/src/`)

Rust backend with Tauri v2. Entry: `main.rs` → `lib.rs::run()`.

- **`lib.rs`** — Tauri app builder: registers plugins and commands, enforces a single instance, and hides the main window to the tray on close
- **`commands.rs`** — Tauri IPC commands:
  - `add_word` — add a vocabulary word with meaning, topic and description
  - `import_words` — add words from CSV text, skipping words that already exist in any topic (case-insensitive)
  - `get_words` — list a topic's words with search and sorting
  - `update_word` — edit a word, its meaning and its description
  - `delete_word` — delete a word
  - `get_topics` — list all topics with active/inactive status
  - `toggle_topic` — toggle a topic on/off
  - `rename_topic` — rename a topic, unless the name is taken
  - `delete_topic` — delete a topic and its words
  - `get_databases` — get the open database and the recent ones
  - `create_database` — create `<name>.db` in a folder and switch to it
  - `open_database` — switch to an existing database file
  - `get_settings` — get notification interval and active status
  - `update_settings` — update interval and active status
- **`scheduler.rs`** — Background thread that sends a word notification at the configured interval
- **`tray.rs`** — Tray icon and its Open / Quit menu
- **`db.rs`** — SQLite schema and queries, `migrate`, which adds the columns and the foreign key that databases from older versions are missing, and `DbState`, which holds the one open database or none
- **`databases.rs`** — Creates, opens and switches database files
- **`config.rs`** — App settings, saved as `settings.json` in the app data folder. Code that locks both states locks `ConfigState` before `DbState`
- **`csv_import.rs`** — CSV parsing and duplicate checks for `import_words`
- **`models.rs`** — Rust structs for `Word`, `ImportResult`, `Topic`, `Settings`, `DatabaseInfo`, `Databases`, `GetWordsParams`

### Storage

The user creates databases (`.db` files) in folders of their choice. One is open at a time, and the last one is reopened at launch. The app data folder holds only `settings.json`: `interval_minutes` (default 60), `is_active` and `recent_databases` (paths, last opened first, at most 10). These settings are shared by all databases.

Each database has two tables:
- **`words`** — id, word, meaning, topic (foreign key to `topics.topic`, cascades on rename and delete), description (Markdown, not shown in notifications), times_shown, last_shown, created_at
- **`topics`** — id, topic (unique), is_active

### Other

- **`example/`** — Original Telegram bot prototype. Uses Telegraf + sqlite3. Kept as domain reference, not part of the Tauri build.
- **`.github/workflows/release.yml`** — Builds the `.deb`, `.AppImage`, `.exe` and both `.dmg` installers when a GitHub release is published. Before a release, bump the version in `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json` and `src/constants/app.ts`.
- **`src-tauri/capabilities/default.json`** — Tauri v2 permissions for the main window: `core:default`, `notification:default`, `dialog:allow-open` (native file and folder pickers), plus creating and focusing the About window
- **`tauri.conf.json`** — App identifier: `com.albertarakelyan.vocabwisp`, window 800×600

## Routes

- `/` — WordsPage (add words, manage topics)
- `/wordbook/:topicId` — WordbookPage (rename or delete a topic; view, search, edit and delete its words)
- `/settings` — SettingsPage (appearance and notification settings)

## Component Conventions

- **No proxy `index.ts` files** — Never create an `index.ts` (or any other file) that only re-exports from other files, anywhere in `src/`. Import everything directly from the file that defines it.
- **UI components** (`src/components/UI/`) — Generic, reusable primitives (Button, Input, Modal, etc.) that form our own design system. **Follow the `ui-component-creation` skill when creating or changing one.** In short:
  - One flat file per component (`Button.tsx`) with a named `export function` and its `{Component}Props` type in the same file.
  - Imported directly from its file: `import { Button } from "../components/UI/Button"`.
  - Props extend the native element's: `React.ComponentProps<'button'>`.
  - Use only the variants a component already has. Never add a variant, size or color unless asked, and never restyle a component through `className` (it is for layout only).
  - Build screens from these components. Don't style one-off buttons, inputs or cards in pages.
- **Page components** (`src/pages/`) — Full page views. Page-specific child components go in `src/pages/{PageName}/components/`.
- **Shared components** (`src/components/`) — Non-UI components shared across pages.
- **Data/services layer** — Never call Tauri `invoke` (or any data-fetching) directly inside a component. Wrap each IPC command in a service function under `src/services/{domain}/{domain}Service.ts`. Group services by the **model/domain they operate on**, not by the page that uses them: word operations (`getWords`, `addWord`) live in `wordsService.ts`, while topic operations (`getTopics`, `toggleTopic`) live in `topicsService.ts` — even though a single page may use both. Service functions are thin `invoke` wrappers that return the promise **without** try/catch — the calling component handles `.then`/`.catch` (e.g. inside a `useEffect`) so it decides how to surface errors. Domain types used by a service live next to it in `{domain}Types.ts` (e.g. `wordsTypes.ts` holds `Word`/`IGetWordsParams`, `topicsTypes.ts` holds `Topic`), imported by both the service and its consumers.
- **Type placement** — Applies everywhere except `src/components/UI/`, where props types stay in the component file. Never declare types/interfaces (props interfaces, union types, etc.) inline inside a component file. Put them in a `types.ts` file co-located as close as possible to where they are used, and import them. For a folder of related components (e.g. a page's `components/` folder), a single shared `types.ts` in that folder is preferred — all components in the folder import from it. Naming: `I{Component}Props` for props interfaces, `{Name}Type` for union type aliases. **`src/types.ts` (create it when first needed) is only for truly global/shared types** — domain types (e.g. `Word`) belong in their domain's `{domain}Types.ts`, not here.
- **Table components** — The exception to dumb UI primitives. Never create a generic `<Table>` component in `components/UI/`. Instead create a context-specific `<Entity>Table` (e.g. `WordsTable`) placed in a page's `components/` folder (or shared `components/` if reused), built from native table tags (`<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>`) styled with the theme tokens. Unlike other UI components, tables own their own mappings and business logic (data fetching, sort/search state) rather than being purely presentational.
- See `.claude/skills/ui-component-creation/` (UI components), `.claude/skills/react-component-creation/` (all other components) and `.claude/rules/` for the detailed conventions.

## Design Approach

- **GTK-inspired look** — Flat solid surfaces, subtle fills, one blue accent. No gradients, glows or blur. Use the `accent` button for the one main action of a section and `danger` for deleting.
- **Theme tokens only** — Colors, text sizes and radii come from `src/assets/theme.css` (`bg-card`, `text-fg-dim`, `text-title-4`, `rounded-button`), in pages too. No hex values and no Tailwind palette colors.
- **Dark and light mode** — Everything must look right in both. Tokens switch on their own, so never use `dark:` or `light:` variants for colors. A new color token needs a value for both modes.
- **Messages** — Show short messages with `showToast` from `src/lib/toast.ts`.
- **Card/island-based layout** — UI sections are wrapped in a `Card`, or in a `BoxedList` with `Row` items when the content is a list of things or settings. Examples: the word-adding form on WordsPage (`Card`), the topics and the settings (`BoxedList`). New features should follow this pattern — each logical group of content gets its own card/island.
- **Settings page structure** — All settings live on a single page (no separate tabs or sub-pages). Each category of settings is a separate `BoxedList` with a title above it (e.g., Databases, Notifications, Appearance). When adding new settings, create a new section rather than cramming into an existing one.

## Documentation Lookup

Before working with any package, library, or framework, always check its documentation first using **Context7** (resolve-library-id → query-docs). If Context7 fails or returns insufficient results, fall back to **WebFetch** to retrieve the docs directly. Checking docs is mandatory — never rely solely on training data for package APIs.

## Key Technical Details

- Fully local app: words live in SQLite files the user creates, and there is no server, account or remote API
- Tauri v2 (not v1) — uses plugin system (e.g. `tauri-plugin-notification`) and capabilities-based security model
- Frontend communicates with Rust via Tauri's `invoke` IPC mechanism
- Vite dev server: `strictPort: true` on port 1420; Tauri expects this exact port
- Rust crate named `vocabwisp_lib` (avoids Windows cargo name conflicts)
- TypeScript strict mode with `noUnusedLocals` and `noUnusedParameters`
- Styling: Tailwind CSS 4 with our own design tokens and UI components
- Routing: React Router DOM 7
