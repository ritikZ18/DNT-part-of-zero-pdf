# Security and Privacy

- Only HTTP(S) top-level pages are supported.
- Extracted markup is never injected; all source text is HTML-escaped.
- Source links are derived only from the current page URL and its anchors.
- No form values, password fields, tokens, cookies, or hidden content are collected.
- No remote fonts, analytics, network requests, command execution, or cloud processing exist.
- The original document DOM is not rewritten. DNT adds and removes an isolated Shadow DOM overlay.
- Cached data and preferences remain in `chrome.storage.local` and can be cleared with browser extension storage controls.
