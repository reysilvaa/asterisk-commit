<div align="center">
  <img src="media/logo.png" alt="Asterisk Commit" width="72" />
  <h1>Asterisk Commit</h1>
  <p><strong>Generate clean, accurate Conventional Commit messages with AI — zero watermarks, multi-repo ready.</strong></p>
  <p>by <strong>Reynald Silva</strong></p>
</div>

<p align="center">
  <img src="media/preview.jpg" alt="Asterisk Commit Preview" width="100%" />
</p>

## Brand & UI System

<p align="center">
  <img src="media/brandkit.jpg" alt="Asterisk Commit Brand & UI Kit" width="100%" />
</p>

## Features

- **Staged-First Diff Analysis** — Automatically prioritizes staged changes (`git diff --cached`). Falls back to all working-tree and untracked changes when nothing is staged.
- **Smart Diff Chunking** — Splits diffs per file, strips lockfiles/minified noise, and budgets context cleanly so AI focuses on real code changes.
- **Multi-Repo & Multi-Workspace Support** — Detects each Git repository independently via Source Control context or the sidebar repo selector.
- **Watermark & Reasoning Sanitization** — Strips `<think>` blocks and AI provider footers automatically via remote sanitizer service.
- **Resilient Proxy Rotation** — Background health checks, automatic dead-proxy pruning, cooldown tracking, and seamless direct fallback.
- **Custom Settings UI** — Dedicated webview settings panel for Base URL, API Key, Model, Language, System Prompt & Rules, Proxies, and Sanitizer credentials.

## Quick Start

1. Open the **Asterisk Commit** sidebar (or press `Ctrl+Shift+P` → `Asterisk Commit: Open Settings`).
2. Click the **⚙** icon and fill in your **Base URL** (OpenAI-compatible) and **API Key**.
3. Click **Generate** in the sidebar — or click the **Asterisk** icon directly in VS Code's Source Control header.

## Build & Install

```bash
# Package VSIX
npx @vscode/vsce package --allow-missing-repository -o build/asterisk-commit.vsix

# Install to VS Code
code --install-extension build/asterisk-commit.vsix
```

## Author

**Reynald Silva**
