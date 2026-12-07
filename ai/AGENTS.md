# ai/AGENTS.md

## Purpose
Design and evaluation assets for the multilingual business assistant.

## Responsibilities
Define the provider contract, the tool schemas, the prompts and the evaluation set. Keep
the assistant grounded in database tools rather than in prose.

## Structure
`architecture/`, `prompts/`, `tools/`, `providers/`, `knowledge/`, `evaluations/`.

## Technology (planned)
Provider-agnostic HTTP clients from the Spring API; no vendor SDK in domain code.

## Important files
`architecture/provider-contract.md`, `tools/tools.json`, `evaluations/qa-set.json`.

## Interfaces (planned)
`/api/v1/ai/conversations`, `/api/v1/ai/chat`, `/api/v1/ai/voice`, `/api/v1/ai/tools`.

## Database tables (planned)
`ai_conversations`, `ai_messages`, `ai_tool_executions`, `ai_feedback`,
`ai_provider_configs`, `ai_knowledge_documents` — none migrated yet.

## Dependencies
The API, a provider key, and the tool endpoints the assistant calls.

## Environment variables
`AI_PROVIDER` (`none` by default), `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL`.

## Run / test
Nothing to run yet. Evaluations will run as a script against the built feature.

## Status
Design only.

## Known issues
None — there is no implementation to have issues.

## Pending
Everything: provider adapter, tool execution with confirmation, conversation storage,
voice, evaluation harness.

## Next recommended task
Implement `get_booking` and `list_pending_bookings` as read tools behind a provider
adapter, then run the evaluation set against them.

## Decisions
Read by default, write with confirmation; every tool call audited; no business figures in
prompts or knowledge files.
