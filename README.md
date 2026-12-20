# DNT — part of ZeroPDF

<p align="center"><strong>Turn difficult technical documentation into a focused learning experience—without replacing the original source.</strong></p>

<p align="center">
  <a href="https://github.com/ritikZ18/DNT-part-of-zero-pdf/releases/latest"><img alt="Stable release" src="https://img.shields.io/github/v/release/ritikZ18/DNT-part-of-zero-pdf?label=stable&color=2f766d"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome%20%2F%20Edge-Manifest%20V3-e8b949">
  <img alt="Local first" src="https://img.shields.io/badge/privacy-local--first-65488f">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1f2937"></a>
</p>

![DNT companion mode on the Arch Linux installation guide](docs/screenshots/archwiki-companion.webp)

DNT is a lightweight, local-first browser extension for technical documentation. It keeps the page as the source of truth, then chooses the least disruptive enhancement:

- **Modern documentation** receives a compact companion with its outline, technical signals, and command sequence.
- **Legacy or intranet-style documentation** can open a complete reader with clearer hierarchy, bounded line length, themes, and learning-focused views.

## Two experiences, one source of truth

| Preserve a strong documentation site | Transform a difficult legacy page |
| --- | --- |
| The companion stays beside the original page and surfaces commands without rewriting its layout. | The reader creates a navigable study surface while every block retains a **View in source** link. |
| ![ArchWiki with the DNT companion](docs/screenshots/archwiki-companion.webp) | ![ArchWiki in the full DNT reader](docs/screenshots/archwiki-reader-overview.webp) |

## Learning modes

| Mode | Purpose |
| --- | --- |
| **Journey** | Read the documentation in its original sequence with improved hierarchy. |
| **Essentials** | Focus on warnings, prerequisites, core concepts, and high-value explanations. |
| **Commands** | Isolate executable examples and their surrounding context. |
| **Reference** | Browse the complete extracted source as a searchable reference. |

### Commands stay connected to context

![Arch Linux commands presented as contextual command cards](docs/screenshots/archwiki-command-mode.webp)

DNT recognizes commands, flags, paths, files, environment variables, APIs, components, packages, manual-page references, and keyboard shortcuts. Hover descriptions explain compact notation such as **`^G` → `Ctrl+G`** and **`M-V` → `Alt+V / Meta+V`**.

## Before and after

| Original GNU nano manual | DNT Essentials in Sepia |
| --- | --- |
| ![Original GNU nano documentation](docs/screenshots/nano-original.webp) | ![GNU nano documentation in DNT Essentials mode](docs/screenshots/nano-essentials-sepia.webp) |

![GNU nano shortcut documentation highlighted by DNT](docs/screenshots/nano-shortcuts-sepia.webp)

## Stable capabilities

- Adaptive companion mode and full-reader mode
- Deterministic P0–P5 content prioritization
- Journey, Essentials, Commands, and Reference modes
- Paper, Light, Dark, and Sepia themes
- Documentation sidebar and bounded reading column
- Preserved figures, captions, warnings, code blocks, and source links
- Context-aware technical tokens with accessible hover explanations
- Search, chapter navigation, adjustable text size, and original-page restoration
- Cross-document semantics for cloud-native, Linux, programming, framework, package-manager, IaC, and build documentation
- Local preferences, bounded caching, cancellation guards, and performance telemetry

## Install locally

1. Download the [latest stable release](https://github.com/ritikZ18/DNT-part-of-zero-pdf/releases/latest).
2. Extract the source ZIP.
3. Open `chrome://extensions` or `edge://extensions`.
4. Enable **Developer mode**.
5. Choose **Load unpacked** and select the extracted project directory.
6. Visit a documentation page and click the floating **DNT** button.

The extension shortcut is **`Alt+Shift+D`**.

## Development

No dependency installation, bundler, backend, or external AI service is required.

```bash
npm test
```

| Area | Location |
| --- | --- |
| Content parsing and semantics | `reader/` |
| Companion and preferences | `ui/` |
| Browser and transformation boundaries | `adapters/` |
| Scheduling, caching, and telemetry | `performance/` |
| Architecture, security, roadmap, and release process | `docs/` |
| Dependency-free regression suite | `tests/run-tests.js` |

## Release policy

- **Stable baseline:** [v1.3.2](https://github.com/ritikZ18/DNT-part-of-zero-pdf/releases/tag/v1.3.2)
- Stable tags use semantic versions such as `v1.3.2`.
- New feature work is published first as an **experimental pre-release**, using tags such as `v1.4.0-experimental.1`.
- Experimental work does not replace the stable release until it passes regression testing and is explicitly promoted.

## Privacy

DNT processes the visible page locally. It does not upload page contents, collect analytics, execute documentation commands, or make external network requests.

## Project origin and attribution

The product direction was inspired by [MultimodalLearningEnhancer](https://github.com/sgharlow/MultimodalLearningEnhancer), originally created by **sgharlow** for the Google Chrome Built-in AI Challenge 2025. Future upstream integration will retain the original MIT license and notices. This standalone implementation does not copy upstream source code.

## License

[MIT](LICENSE)
