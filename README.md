# Crate

> Drag-and-drop archive utility for macOS — a tiny, no-frills personal Keka replacement.

<p align="left">
  <img src="src-tauri/icons/128x128.png" alt="Crate icon" width="96" />
</p>

## What it does (v0.1)

Drop files or folders onto the window → name your archive → hit Compress.

- Auto-excludes `.DS_Store` and `__MACOSX/`
- Streams large files (no RAM blowup on multi-GB inputs)
- Auto-renames on collision (`archive.zip`, `archive (1).zip`, ...)
- Editable output name with `.zip` suffix shown as a hint

## Why

Personal Keka replacement, plus an excuse to learn Rust + Tauri.
Full motivation and MVP roadmap: [`docs/spec.md`](docs/spec.md).

## Build from source

Prerequisites: Rust 1.94+, Node 24 LTS (pinned in `.nvmrc`), pnpm.

```bash
nvm use            # picks Node from .nvmrc
pnpm install
pnpm tauri dev     # development window
pnpm tauri build   # production bundle — Mac: .dmg + .app
```

## Stack

| Layer | Tech |
| --- | --- |
| Desktop shell | [Tauri 2](https://tauri.app/) |
| Backend | Rust — [`zip`](https://crates.io/crates/zip) 8.x + [`walkdir`](https://crates.io/crates/walkdir) |
| Frontend | React 19 · TypeScript 5.8 · Tailwind CSS v4 · Vite 7 |

## Roadmap

- [x] **MVP 1** — drag-and-drop ZIP compression
- [ ] MVP 2 — system notification + "Reveal in Finder"
- [ ] MVP 3 — menubar mode + global hotkey
- [ ] MVP 4 — extraction (Rust command already exists, UI pending)
- [ ] MVP 5 — encrypted archives (password)
- [ ] MVP 6 — multi-format (7z, tar.gz, tar.xz, rar)

## Regenerating icons

The Tauri icon CLI does not apply the macOS squircle mask, so the source needs
to be pre-rounded. To regenerate after editing `src-tauri/icons/crate1024x1024.png`:

```bash
python3 -m venv .venv && .venv/bin/pip install pillow   # one-time
.venv/bin/python scripts/squircle.py \
  src-tauri/icons/crate1024x1024.png \
  src-tauri/icons/crate1024x1024-squircle.png
pnpm tauri icon src-tauri/icons/crate1024x1024-squircle.png
```

## License

[MIT](LICENSE) — © 2026 Allen Ming.
