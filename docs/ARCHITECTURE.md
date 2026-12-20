# Architecture

## Activation flow

1. The minimal content scripts register the floating trigger.
2. Activation parses only the most likely primary-content root.
3. The priority engine assigns deterministic P0–P5 labels.
4. The journey builder filters or chapters the same immutable source blocks.
5. The renderer mounts an isolated Shadow DOM overlay.
6. Closing the reader removes the overlay and restores page scrolling.

## Source integrity

Every block includes original text, URL, anchor, source heading, document order, and `modified: false`. The MVP renders text instead of page HTML so scripts, event handlers, and unsafe markup cannot cross into the reader.

## Integration boundary

The modules do not depend on the original AI transformation engine. A future transformation adapter may accept the parsed block model and return separately labeled generated explanations without changing `originalText`.
