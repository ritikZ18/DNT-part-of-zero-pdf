# DNT - part of zero-pdf

DNT is a lightweight, local-first browser extension that turns technical documentation into a structured reading experience while retaining the original content as the source of truth.

## Release 1.3

- Non-destructive full-page reader overlay
- Deterministic P0–P5 content prioritization
- Journey, Essentials, Commands, and Reference modes
- Paper, Light, Dark, and Sepia themes
- Adjustable text size and locally stored preferences
- Source links for every extracted block
- One-click restoration of the original webpage
- No AI, external requests, build step, or backend
- Bounded LRU-style transformation cache
- Single-flight processing and cancellation guards
- Local performance telemetry
- Keyboard shortcut: `Alt+Shift+D`
- Chrome and Microsoft Edge runtime detection
- Search and chapter navigation
- Documentation images and captions preserved in the reader
- Inline command/shortcut emphasis and dedicated learning cards
- Full-viewport responsive storyboard layout
- Visual theme palette switcher with theme-specific learning colors
- ZeroPDF-linked reader and floating-brand logo
- Cross-document semantic detection for Kubernetes, Docker, Helm, Prometheus, Linux, Go, Python, Node.js, React, package managers, IaC tools, and build systems
- Category-aware emphasis for commands, flags, paths, files, environment variables, APIs, components, packages, and keyboard keys
- Adaptive page-quality assessment: companion sidebar for modern docs, complete reader for legacy/intranet-style pages
- Original-layout preservation for documentation systems that already provide strong navigation and readable typography
- Documentation-style sidebar and bounded 900px reading column in the complete reader
- ArchWiki-tested command-sequence companion for dense installation and operations guides

## Install locally

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this project directory.
4. Visit a documentation page and click the floating **DNT** button.

Run the automated checks with `npm test`. No dependency installation is required.

## Architecture

The first implementation is independent from the upstream transformation engine. Its modules live under `reader/` and expose a small `globalThis.DNT` namespace because Manifest V3 content scripts are classic scripts. This keeps integration points explicit and avoids requiring a bundler.

See `docs/DEVELOPMENT_ROADMAP.md` for the phase-by-phase completion record and `docs/RELEASE_CHECKLIST.md` for the remaining desktop-browser acceptance checks.

## Project origin and attribution

This product direction was inspired by [MultimodalLearningEnhancer](https://github.com/sgharlow/MultimodalLearningEnhancer), originally created by **sgharlow** for the Google Chrome Built-in AI Challenge 2025. The future upstream integration will retain the original MIT license and notices. This standalone prototype does not copy upstream source code.

## Privacy

DNT processes the visible page locally. It does not upload page contents, collect analytics, execute commands from documentation, or make external network requests.
