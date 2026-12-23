# VocabWisp: Developer README

Technical reference for working on the VocabWisp codebase. For installing and using the app, see [README.md](./README.md) and [resources/INSTALLATION.md](./resources/INSTALLATION.md).

## Prerequisites

Before running the project, make sure you have the following installed:

- **Node.js** (v20.19 or later, or v22.12 or later) — [nodejs.org](https://nodejs.org/)
- **Yarn** (v1.x) — install via `npm install -g yarn`
- **Rust** (stable toolchain) — [rustup.rs](https://rustup.rs/)
- **Tauri v2 system dependencies** — platform-specific native libraries required by Tauri. See the official guide: [Tauri v2 Prerequisites](https://v2.tauri.app/start/prerequisites/)

## Installation

Clone the repository and install frontend dependencies:

```bash
git clone https://github.com/AlbertArakelyan/VocabWisp.git vocabwisp-desktop
cd vocabwisp-desktop
yarn install
```

Rust dependencies (defined in `src-tauri/Cargo.toml`) are fetched automatically on the first build.

## Running

**Development mode** (recommended):

```bash
yarn tauri dev
```

This launches the Tauri native window alongside the Vite dev server with hot-reload on port 1420.

**Frontend only** (no native window):

```bash
yarn dev
```

Useful for working on the UI without compiling Rust on every change.

**Production build:**

```bash
yarn tauri build
```

Produces a distributable binary for your platform.

**macOS universal build:**

`yarn tauri build` on a Mac only produces a binary for that Mac's own architecture. Build a universal binary instead, so a single DMG runs natively on both Apple Silicon and Intel Macs and users never have to know which one they own.

Run this on an Apple Silicon Mac. Both Rust targets are required even though you are already on ARM, because the universal build compiles each half and merges them.

```bash
rustup target add aarch64-apple-darwin x86_64-apple-darwin

yarn tauri build --target universal-apple-darwin
```

The `.app` and `.dmg` land under `src-tauri/target/universal-apple-darwin/release/bundle/`.

macOS builds are ad-hoc signed through `bundle.macOS.signingIdentity` in `tauri.conf.json`, set to the `-` pseudo-identity. That is what lets the app launch on Apple Silicon without a paid Apple Developer certificate. It is not notarization, so a first launch still goes through System Settings, Privacy & Security, Open Anyway. See [Tauri's ad-hoc signing docs](https://v2.tauri.app/distribute/sign/macos/#ad-hoc-signing).

Check the result before publishing:

```bash
lipo -archs "src-tauri/target/universal-apple-darwin/release/bundle/macos/VocabWisp.app/Contents/MacOS/VocabWisp"
codesign -dv --verbose=4 "src-tauri/target/universal-apple-darwin/release/bundle/macos/VocabWisp.app"
```

`lipo` should report both `x86_64` and `arm64`. `codesign` should report a signature rather than `code object is not signed at all`.

## Releasing

1. Bump the version in `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json` and `src/constants/app.ts`. Run any Cargo command so `Cargo.lock` picks it up.
2. Commit and push to `main`.
3. Publish a GitHub release tagged `v<version>`.

`.github/workflows/release.yml` then builds the `.deb`, `.AppImage`, `.exe` and both `.dmg` installers (one per Mac architecture) and attaches them to the release.

## Tech Stack

### Frontend

The user interface is built with **React 19** and **TypeScript**, bundled by **Vite**.

- **React Router DOM 7** handles client-side routing between the Words, Wordbook and Settings pages.
- **Tailwind CSS 4** provides utility-first styling.
- **Our own UI components** (`src/components/UI/`), inspired by GTK, are built on Tailwind. Colors and sizes for dark and light mode live in `src/assets/theme.css`.
- The frontend communicates with the Rust backend through Tauri's `invoke` IPC mechanism — every database operation is a Rust function called from JavaScript.

### Backend

The backend is written in **Rust** and runs inside the **Tauri v2** shell. It handles all data persistence and schedules the word notifications.

- **rusqlite 0.31** (with the `bundled` feature) provides an embedded SQLite database. The `bundled` flag compiles SQLite from source as part of the Rust build, so there is no need to install SQLite separately on the host system. The database file (`vocabwisp.db`) is created at first launch in the app's data directory.
- Database access is wrapped in a `Mutex<Connection>` managed as Tauri state, which ensures thread-safe access from async command handlers.
- **serde** and **serde_json** handle serialization between Rust structs and the JSON payloads sent to the frontend.

The SQLite schema consists of three tables:

| Table | Purpose |
|---|---|
| `words` | Vocabulary entries with word, meaning, topic, repetition tracking (times_shown, last_shown) |
| `topics` | Unique topic names with an active/inactive toggle |
| `settings` | Notification interval (in minutes) and global active flag |

### Security

Tauri v2 uses a capabilities-based permission model. The main window has `core:default`, `notification:default`, and permission to create and focus the About window. The About window has only `core:default` and permission to close itself.

## Project Structure

```
vocabwisp-desktop/
├── src/                    # React frontend
│   ├── components/         # Layout, About window and UI primitives
│   ├── pages/              # WordsPage, WordbookPage, SettingsPage
│   ├── services/           # Tauri invoke wrappers and domain types
│   ├── App.tsx             # Router
│   ├── main.tsx            # Main window entry point
│   └── about.tsx           # About window entry point
├── src-tauri/              # Rust backend
│   ├── src/
│   │   ├── lib.rs          # Tauri app setup and command registration
│   │   ├── commands.rs     # IPC command handlers
│   │   ├── db.rs           # SQLite schema, queries, and connection
│   │   ├── models.rs       # Data structs (Word, Topic, Settings)
│   │   ├── scheduler.rs    # Sends word notifications at the chosen interval
│   │   └── tray.rs         # Tray icon and menu
│   ├── capabilities/       # Tauri v2 permission definitions
│   └── tauri.conf.json     # App config (identifier, window, build hooks)
├── resources/              # User docs and README images
├── example/                # Original Telegram bot prototype (reference only)
├── SPEC.md                 # Feature specification and development roadmap
└── CLAUDE.md               # AI assistant context for this codebase
```
