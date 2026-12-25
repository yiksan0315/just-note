<div align="center">
  <img src="./just-note.png" alt="just-note icon" width="96" height="96" />
  <h1>just-note</h1>
  <p>A lightweight, background-resident instant markdown note app built with Tauri, React, and Rust.</p>
  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
  </p>
  <p><a href="./README-ko.md">한국어 README 보기 (Korean)</a></p>
</div>

## What is just-note?

**just-note** is a minimalist desktop scratchpad designed to stay quietly in your system tray and pop up instantly with a global hotkey (`Ctrl+Alt+J` by default). You don't need to save every quick thought—notes live in memory by default—yet you can open existing Markdown files or save any tab to disk whenever you want.

## Why just-note?

- **Instant capture without friction**: Runs silently in the background with minimal memory and CPU overhead, summoned in an instant via global shortcut.
- **No forced file management**: Great for temporary notes, snippets, and checklists that don't deserve a permanent file—with full open/save support when they do.
- **Distraction-free single-pane Markdown**: Edit with Obsidian-style live inline Markdown rendering or switch to raw Markdown source mode without a split preview pane.

## Features

- **Live Inline Markdown & Raw Source Modes**: Toggle seamlessly between live rendering (TipTap) and raw Markdown source editing (`Ctrl+/` or header button).
- **Global Show/Hide Hotkey**: Press `Ctrl+Alt+J` (customizable in Settings) from anywhere to show or hide the window while preserving all open tabs in memory.
- **System Tray & Autostart**: Closing the window hides it to the system tray. Optional launch-at-startup in Settings.
- **Tabbed Workflow**:
  - Open multiple tabs (`Ctrl+T`), close with the `×` button, middle-click, or `Ctrl+W`.
  - Native confirmation dialog before closing tabs with unsaved content (optionally skipped for clean opened files).
- **Minimal Frameless Window**:
  - Thin top drag strip for effortless window repositioning.
  - Configurable initial window size (`width × height`) in Settings.
  - Always-on-top pin, minimize, fullscreen toggle, and quick hide button.
- **Customizable Editor & Themes**:
  - 6 built-in themes: `Dark`, `Light`, `Nord`, `Sepia`, `Dracula`, `OLED`.
  - Optional line numbers in both Live and Raw modes.
  - Adjustable font size.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+Alt+J` | Global show / hide window (configurable) |
| `Ctrl+T` | New tab |
| `Ctrl+W` | Close current tab |
| `Ctrl+O` | Open Markdown file |
| `Ctrl+S` | Save current tab |
| `Ctrl+B` / `Ctrl+I` / `Ctrl+K` / `` Ctrl+` `` | Bold / Italic / Strikethrough / Inline code (Raw mode) |
| `Ctrl+Shift+K` | Insert code block (Raw mode) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) & [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/) & Tauri v2 prerequisites for your OS

### Development

```bash
pnpm install
pnpm tauri dev
```

### Build

```bash
pnpm tauri build
```

## Tech Stack

- **Desktop Runtime**: [Tauri v2](https://v2.tauri.app/) (Rust)
- **Frontend**: React 19, TypeScript, Vite
- **Editor**: [TipTap](https://tiptap.dev/) & `tiptap-markdown`
- **Icons**: [Lucide React](https://lucide.dev/)

## Configuration

Settings are stored locally in your OS config directory (e.g. `%APPDATA%\com.justnote.app\settings.json` on Windows) and can be updated from the in-app **Settings** modal.

## License

This project is licensed under the [MIT License](./LICENSE).
