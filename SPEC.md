# VocabWisp — Specification

## About

VocabWisp is a desktop vocabulary learning app that helps users memorize new words by sending them as notifications. It originated as a Telegram bot prototype and is being rebuilt as a cross-platform desktop application.

## Tech Stack

### Frontend
- **React 19** — UI framework
- **TypeScript 5.8** (strict mode) — type-safe frontend code
- **Vite 7** — bundler and dev server
- **Tailwind CSS 4** — utility-first styling
- **Own UI components** — GTK-inspired design system with dark and light mode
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
- React frontend with reusable UI components

### Round 2 — System Notifications ✅

Send vocabulary reminders as native OS notifications while the app is running.

- Native notifications on Windows, macOS and Linux through `tauri-plugin-notification`
- Send a random word from the active topics at a fixed interval
- Deliver vocabulary words as system-level desktop notifications
- Respect user settings for notification frequency

### Round 3 — Spaced Repetition ❌

- Choose which word to send, and when, based on spaced-repetition intervals instead of at random
