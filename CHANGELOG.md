# Changelog

## 1.4.0-experimental.2

- Added a lightweight structured document tree that preserves nested commands, ordered lists, tables, links, images, captions, warnings, whitespace, and source anchors without duplicate top-level rendering.
- Unified command and technical-block detection in a shared classifier with JSON validation and INI, YAML, shell, output, configuration, path, and source-code distinctions.
- Added right-side command boundaries, stronger evidence for ambiguous tool names, and renderer confidence thresholds.
- Separated structural type from priority and retained procedural context in Essentials and Commands modes.
- Moved theme descriptions and local telemetry into Settings and added exact source focus behavior.
- Added session-first byte-bounded caching, rendered-DOM fixtures, and GitHub Actions checks.
- Stable v1.3.2 remains unchanged.

## 1.4.0-experimental.1

- Added confidence and evidence metadata for explicit technical semantics.
- Added negative contextual checks for ambiguous English/tool words including `go`, `make`, `cat`, `set`, `node`, `gh`, `mount`, and `ping`.
- Prevented nested structural elements from being extracted twice.
- Added typed preformatted blocks for terminal commands, configuration, paths, source code, output, YAML, JSON, and generic examples.
- Replaced generic “Command to run” labeling with type-specific reader guidance.
- Reduced per-paragraph card decoration, token-count labels, and redundant token chips.
- Added an actual P4 priority path and stopped inheriting keyword priority from section headings.
- This build is experimental and does not replace stable v1.3.2.

## 1.3.2

- Fixed `gh` being detected inside ordinary words such as `right` and `slightly`.
- Added contextual hover and accessible descriptions for keyboard shortcuts, including `^G` → `Ctrl+G` and `M-V` → `Alt+V`.
- Prevented command detection from swallowing adjacent prose such as `ping Unlike Pico`.
- Improved inline-token and chip wrapping to preserve baseline alignment in long documentation paragraphs.
- Added regression tests for command boundaries, shortcut explanations, contextual markup, and prose alignment cases.

## 1.3.1

- Fixed repeated single-character highlighting on documentation such as ArchWiki.
- Inline semantic annotations now retain exact source character ranges.
- Added a regression test proving a source-marked `e` key does not highlight every letter `e` in its paragraph.

## 1.3.0

- Added an adaptive documentation quality assessor.
- Modern documentation layouts now open a non-destructive DNT companion sidebar.
- Legacy and intranet-style pages continue to receive the complete enhanced reader.
- Added a manual Open enhanced reader override from companion mode.
- Added original-page outline navigation and technical-token summaries to companion mode.
- Replaced the wide storyboard content grid with a documentation sidebar and bounded reading column.
- Added automated modern-versus-legacy layout decision tests.
- Validated adaptive behavior against the live Arch Linux Installation Guide structure.
- Added ArchWiki note, tip, and warning callout preservation.
- Added root-shell commands, Arch installation tools, man-page references, key names, and environment assignments.
- Added ordered command-sequence navigation to companion mode for dense procedural guides.

## 1.2.0

- Replaced Nano-specific matching with a general technical semantic detector.
- Added coverage for major cloud-native, Linux, programming-language, framework, package-manager, IaC, and build-tool conventions.
- Added distinct token categories for commands, flags, paths, files, environment variables, APIs, components, packages, code identifiers, and keys.
- Added Technical Workflow and Code Concept learning cards.
- Added representative automated tests across Kubernetes, Docker, Go, Python, React, Node.js, Prometheus, and Linux documentation.

## 1.1.0

- Preserved documentation figures, standalone images, alt text, and captions.
- Expanded the reader into a full-viewport responsive storyboard.
- Detected inline shortcuts and rendered them as high-weight command tokens.
- Turned command-heavy prose into contextual Shortcut Workflow cards.
- Added contextual Command to Run treatment for standalone code blocks.
- Replaced the native theme dropdown with visual palette controls.
- Added a theme story strip with distinct semantic colors per reading environment.
- Added new DNT/ZeroPDF marks and hover links to the ZeroPDF website.

## 1.0.0

- Added source-preserving content extraction and validation.
- Added deterministic P0–P5 priority classification.
- Added Journey, Essentials, Commands, and Reference views.
- Added search, chapter controls, four themes, and font sizing.
- Added Chrome/Edge detection and a transformation integration boundary.
- Added single-flight scheduling, cancellation, bounded caching, and telemetry.
- Added security, architecture, performance, roadmap, and baseline documentation.
- Added dependency-free automated tests and extension keyboard shortcut.

## 0.1.0

- Initial standalone reader prototype.
