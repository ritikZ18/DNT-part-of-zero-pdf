# Baseline Test Report

## Standalone prototype

| Check | Status | Notes |
| --- | --- | --- |
| Manifest parses | Pass | Manifest V3; JSON and automated test |
| Floating trigger | Pending browser validation | All HTTP(S) pages |
| Source extraction | Pending browser validation | Primary content heuristic |
| Original restoration | Pending browser validation | Overlay removal only |
| External requests | Pass by design | No fetch/XHR usage |
| Idle processing | Pass by design | Event-driven; no timers or observers |
| Priority engine | Pass | Automated deterministic tests |
| Mode filtering | Pass | Automated Journey/Essentials/Commands tests |
| Cache hashing | Pass | Automated stability tests |

The archived upstream project has not been cloned or modified in this workspace. Its original 16-item checklist remains pending until the upstream repository and Chrome/Edge test environments are available.
