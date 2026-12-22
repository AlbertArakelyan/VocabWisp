# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Git

- **Never commit on your own.** Only run `git commit` (or push) when the user explicitly asks for it. Make and stage changes freely, but leave committing to an explicit request.
- **Always check the current branch before committing.** Run `git rev-parse --abbrev-ref HEAD` (or `git status -b`) right before committing. The branch shown in the session-start environment snapshot is a stale point-in-time value and is often wrong by the time you commit, since the user switches branches during the session.
- **Never create a branch on your own.** Commit onto whatever branch is already checked out. Work usually happens on an issue branch named `<issue-number>-<slug>` that the user checked out before asking, so branching "to be safe" moves the commit off the branch the work belongs to. Only create a branch when the user explicitly asks for one.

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

- **`App.tsx`** — Root component with React Router routes and the toast container
- **`components/layouts/MainLayout/MainLayout.tsx`** — Navbar (Words / Settings links, About button) and page outlet
- **`components/AboutWindow.tsx`** — Contents of the About window
- **`pages/WordsPage.tsx`** — Add vocabulary words (word/meaning/topic), upload words from CSV, view and toggle topics
- **`pages/WordbookPage/`** — Words of a single topic in a table with search, sorting, edit and delete
- **`pages/SettingsPage.tsx`** — Configure notification interval (1–1440 min) and active status
- **`components/UI/`** — Reusable UI components (Button, ConfirmationModal, Input, Modal, Toggle), each in its own folder with `ComponentName.tsx` and `types.ts`. See `.claude/skills/ui-component-creation/SKILL.md` for conventions.
- **`services/`** — Tauri `invoke` wrappers and domain types, grouped by domain (`words`, `topics`, `settings`), plus `windows` for opening the About window
- **`constants/app.ts`** — `APP_VERSION`, shown in the About window
- **`index.css`** — Tailwind CSS entry point

### Backend (`src-tauri/src/`)

Rust backend with Tauri v2. Entry: `main.rs` → `lib.rs::run()`.

- **`lib.rs`** — Tauri app builder: registers plugins and commands, enforces a single instance, and hides the main window to the tray on close
- **`commands.rs`** — Tauri IPC commands:
  - `add_word` — add a vocabulary word with meaning and topic
  - `import_words` — add words from CSV text, skipping words that already exist in any topic (case-insensitive)
  - `get_words` — list a topic's words with search and sorting
  - `update_word` — edit a word and its meaning
  - `delete_word` — delete a word
  - `get_topics` — list all topics with active/inactive status
  - `toggle_topic` — toggle a topic on/off
  - `get_settings` — get notification interval and active status
  - `update_settings` — update interval and active status
- **`scheduler.rs`** — Background thread that sends a word notification at the configured interval
- **`tray.rs`** — Tray icon and its Open / Quit menu
- **`db.rs`** — SQLite schema and queries (`vocabwisp.db`)
- **`csv_import.rs`** — CSV parsing and duplicate checks for `import_words`
- **`models.rs`** — Rust structs for `Word`, `ImportResult`, `Topic`, `Settings`, `GetWordsParams`

### Database Schema (SQLite)

Three tables:
- **`words`** — id, word, meaning, topic, times_shown, last_shown, created_at
- **`topics`** — id, topic (unique), is_active
- **`settings`** — id, interval_minutes (default 60), is_active

### Other

- **`example/`** — Original Telegram bot prototype. Uses Telegraf + sqlite3. Kept as domain reference, not part of the Tauri build.
- **`.github/workflows/release.yml`** — Builds the `.deb`, `.AppImage`, `.exe` and both `.dmg` installers when a GitHub release is published. Before a release, bump the version in `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json` and `src/constants/app.ts`.
- **`src-tauri/capabilities/default.json`** — Tauri v2 permissions for the main window: `core:default`, `notification:default`, plus creating and focusing the About window
- **`tauri.conf.json`** — App identifier: `com.albertarakelyan.vocabwisp`, window 800×600

## Routes

- `/` — WordsPage (add words, manage topics)
- `/wordbook/:topicId` — WordbookPage (view, search, edit and delete a topic's words)
- `/settings` — SettingsPage (notification settings)

## Component Conventions

- **UI components** (`src/components/UI/`) — Generic, reusable primitives (Button, Input, Modal, etc.). Each gets its own folder with `ComponentName.tsx` + `types.ts`. Props extend the root HTML element's attributes. Use DaisyUI classes, not raw Tailwind. No barrel/index files — import directly (e.g., `import Button from '../components/UI/Button/Button'`).
- **Page components** (`src/pages/`) — Full page views. Page-specific child components go in `src/pages/{PageName}/components/`.
- **Shared components** (`src/components/`) — Non-UI components shared across pages.
- **Data/services layer** — Never call Tauri `invoke` (or any data-fetching) directly inside a component. Wrap each IPC command in a service function under `src/services/{domain}/{domain}Service.ts`. Group services by the **model/domain they operate on**, not by the page that uses them: word operations (`getWords`, `addWord`) live in `wordsService.ts`, while topic operations (`getTopics`, `toggleTopic`) live in `topicsService.ts` — even though a single page may use both. Service functions are thin `invoke` wrappers that return the promise **without** try/catch — the calling component handles `.then`/`.catch` (e.g. inside a `useEffect`) so it decides how to surface errors. Domain types used by a service live next to it in `{domain}Types.ts` (e.g. `wordsTypes.ts` holds `Word`/`IGetWordsParams`, `topicsTypes.ts` holds `Topic`), imported by both the service and its consumers.
- **Type placement** — Never declare types/interfaces (props interfaces, union types, etc.) inline inside a component file. Put them in a `types.ts` file co-located as close as possible to where they are used, and import them. For a folder of related components (e.g. a page's `components/` folder), a single shared `types.ts` in that folder is preferred — all components in the folder import from it. Naming follows the UI conventions: `I{Component}Props` for props interfaces, `{Name}Type` for union type aliases. **`src/types.ts` (create it when first needed) is only for truly global/shared types** — domain types (e.g. `Word`) belong in their domain's `{domain}Types.ts`, not here.
- **Table components** — The exception to dumb UI primitives. Never create a generic `<Table>` component in `components/UI/`. Instead create a context-specific `<Entity>Table` (e.g. `WordsTable`) placed in a page's `components/` folder (or shared `components/` if reused), built from native table tags (`<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>`) styled with DaisyUI's `table` class. Unlike other UI components, tables own their own mappings and business logic (data fetching, sort/search state) rather than being purely presentational.
- See `.claude/skills/` and `.claude/rules/` for detailed component creation conventions.

## Design Approach

- **Card/island-based layout** — UI sections are wrapped in card-like containers (rounded, with padding and background). Examples: the word-adding form on WordsPage, the settings block on SettingsPage. New features should follow this pattern — each logical group of content gets its own card/island.
- **Settings page structure** — All settings live on a single page (no separate tabs or sub-pages). Each category of settings is a separate card/island with a title (e.g., General, Notifications, Memory). When adding new settings, create a new card section rather than cramming into an existing one.

## Documentation Lookup

Before working with any package, library, or framework, always check its documentation first using **Context7** (resolve-library-id → query-docs). If Context7 fails or returns insufficient results, fall back to **WebFetch** to retrieve the docs directly. Checking docs is mandatory — never rely solely on training data for package APIs.

## Key Technical Details

- Fully local app: all data lives in SQLite and there is no server, account or remote API
- Tauri v2 (not v1) — uses plugin system (e.g. `tauri-plugin-notification`) and capabilities-based security model
- Frontend communicates with Rust via Tauri's `invoke` IPC mechanism
- Vite dev server: `strictPort: true` on port 1420; Tauri expects this exact port
- Rust crate named `vocabwisp_lib` (avoids Windows cargo name conflicts)
- TypeScript strict mode with `noUnusedLocals` and `noUnusedParameters`
- Styling: Tailwind CSS 4 + DaisyUI 5
- Routing: React Router DOM 7
