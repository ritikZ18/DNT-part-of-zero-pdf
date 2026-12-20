# DNT v1.4 reader-integrity experiment

This branch is an experimental continuation of stable v1.3.2. It is intentionally published as a pre-release and does not move the stable baseline.

## Implemented in experimental.1

- Context-required detection for ambiguous tool names in prose.
- Confidence and evidence metadata for tokens originating in explicit HTML.
- Negative regressions for ordinary uses of go, make, cat, set, node, gh, mount, and ping.
- Duplicate suppression for content nested inside selected lists, tables, figures, and callouts.
- Typed preformatted blocks:
  - shell command
  - configuration
  - file path
  - source code
  - terminal output
  - YAML
  - JSON
  - generic preformatted example
- Type-specific reader labels instead of treating every preformatted block as executable.
- Natural paragraph typography with decoration reserved for structural, warning, and technical examples.
- Removed default technical-token counts and redundant keyword-chip rows.
- P4 priority assignment for supporting images, tables, and lists.
- Priority keywords no longer leak from a section heading into every child paragraph.

## Safety invariants

- DNT never executes extracted commands.
- The original source remains available.
- Stable v1.3.2 is not replaced by this experiment.
- No AI, backend, or external document upload is introduced.

## Planned follow-up experiments

1. Structured document AST that preserves links, tables, and nested list hierarchy.
2. Exact source navigation with focus and scroll restoration.
3. Abort-safe activation lifecycle and SPA invalidation.
4. Targeted UI updates for themes, font sizing, and debounced search.
5. Browser fixtures and Chrome/Edge integration coverage.
6. Session-first caching with byte limits and serialized persistence.
7. Intent-based Learn, Task, Command, and Troubleshoot journeys.

Promotion to a stable v1.4 release requires browser acceptance testing and completion of the source-integrity and lifecycle phases.

## Implemented in experimental.2

- Replaced blanket nested-element suppression with a lightweight structured document tree.
- Preserved ordered-list numbering, nested lists, shell blocks, tables, hyperlinks, figures, images, captions, callouts, whitespace, and source anchors.
- Added one shared technical classifier for semantic detection and block classification.
- Added right-side command boundaries and stronger contextual evidence for ambiguous command names.
- Added Linux, Bash, and PowerShell commands plus validated JSON, INI, YAML, configuration, output, source-code, and neutral preformatted classification.
- Applied confidence thresholds before inline highlighting.
- Separated content type from importance; lists, tables, and diagrams no longer become P4 solely because of their element type.
- Preserved nearest headings and prerequisite structures in Essentials and Commands modes.
- Moved theme storytelling and local telemetry into Settings.
- Added exact source focus and scroll restoration.
- Added session-first, byte-bounded persistent caching.
- Added unit regressions, a rendered-DOM Chromium fixture, and GitHub Actions checks.

## Known limitations

- The Chromium fixture skips with an explicit message when no functional Chromium binary is installed; CI and release acceptance must run it with Chrome/Chromium available.
- Microsoft Edge acceptance remains a manual release-gate check because Edge is not installed in the build environment.
- Arbitrarily scripted documentation widgets and closed shadow roots are intentionally not traversed.
- This remains an experimental build and does not replace stable v1.3.2.
