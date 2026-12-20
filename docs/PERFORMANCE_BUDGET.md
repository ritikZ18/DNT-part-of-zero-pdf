# Performance Budget

| Metric | Target | Implementation |
| --- | --- | --- |
| Layout shift before activation | 0 | Fixed floating control only |
| Idle CPU | Near zero | No timers or observers |
| Basic activation | ≤500 ms typical | Synchronous bounded extraction plus cache |
| Cached switching | ≤100 ms typical | In-memory blocks and render-only switching |
| External requests | 0 | No fetch or remote assets |
| Concurrent processing | 1 per URL | Single-flight scheduler |
| Cache size | 10 pages | Access-time bounded local cache |

The telemetry panel reports local stage timings. Targets require manual Chrome and Edge profiling on representative documentation pages before they can be marked verified.
