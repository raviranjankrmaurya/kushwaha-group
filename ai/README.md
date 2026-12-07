# ai/

Design assets for the KUSHWAHA assistant. **No runtime AI code exists yet** — the API
returns 503 for AI routes until `AI_PROVIDER` is configured and the feature is built.

| Folder | Contents |
|---|---|
| `architecture/` | provider contract, request lifecycle, confirmation flow |
| `prompts/` | system prompt drafts, per-task prompts |
| `tools/` | JSON schemas for the functions the assistant may call |
| `providers/` | adapter notes; no SDK code yet |
| `knowledge/` | short factual notes about the business (no figures) |
| `evaluations/` | question/answer pairs, including refusals |

Read `docs/AI_SYSTEM.md` first.
