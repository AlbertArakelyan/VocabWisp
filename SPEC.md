# VocabWisp — Specification

## About

VocabWisp is a desktop vocabulary learning app that sends spaced-repetition notifications to help users memorize new words. It originated as a Telegram bot prototype and is being rebuilt as a cross-platform desktop application.

## Tech Stack

### Frontend
- **React 19** — UI framework
- **TypeScript 5.8** (strict mode) — type-safe frontend code
- **Vite 7** — bundler and dev server
- **Tailwind CSS 4** — utility-first styling
- **DaisyUI 5** — Tailwind component library
- **React Router DOM 7** — client-side routing

### Backend
- **Tauri v2** — cross-platform desktop shell (Rust)
- **Rust (2021 edition)** — backend language
- **rusqlite 0.31** (bundled SQLite) — local database
- **serde / serde_json** — serialization

### Tooling
- **Yarn** — package manager
- **@tauri-apps/cli** — Tauri CLI for dev/build
- **@tauri-apps/api** — frontend-to-Rust IPC via `invoke`

---

## Development Rounds

### Round 1 — Vocabulary Management ✅

Core CRUD functionality for managing vocabulary.

- Add new vocabulary words (word + translation)
- Create and manage topics to organize words
- Settings page for user preferences
- SQLite database backend for persistent storage
- React frontend with DaisyUI components

### Round 2 — System Notifications ❌

Send vocabulary reminders as native OS notifications while the app is running.

- Integrate a cross-platform Rust notification library (Windows, macOS, Linux)
- Schedule notifications based on spaced-repetition intervals
- Deliver vocabulary words as system-level desktop notifications
- Respect user settings for notification frequency and timing
