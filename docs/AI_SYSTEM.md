# AI system — design (not implemented)

This document describes the intended assistant so the next agent does not invent a
different one. **No AI code exists yet**; `/api/v1/ai/*` endpoints are planned only.

## Principles

1. **Grounded or silent.** The assistant answers from the business's own records through
   tools. When a figure is not in the database, it says so. It never estimates a rate or a
   horsepower.
2. **Read by default, write only with confirmation.** Reading a booking is free. Changing a
   status, a rate or a page requires an explicit confirmation step that shows the exact
   change before it is applied.
3. **Every tool call is audited** in `ai_tool_executions`, including the arguments and the
   result summary.
4. **The provider is replaceable.** No provider SDK leaks into the domain code.

## Provider abstraction

`ai/providers/README.md` defines the contract:

```
interface AiProvider {
  name: string;
  supportsStreaming: boolean;
  supportsTools: boolean;
  complete(request: ChatRequest): AsyncIterable<ChatChunk>;
}
```

`AI_PROVIDER=none` (the default) makes every AI endpoint return `503` with a clear message
rather than pretending to answer. Adapters planned: OpenAI-compatible, Anthropic, Sarvam,
and a local model for offline testing.

## Tools (function calling)

| Tool | Kind | Confirmation | Permission |
|---|---|---|---|
| `get_booking(reference)` | read | no | `booking:read` |
| `list_pending_bookings(limit)` | read | no | `booking:read` |
| `machine_rates(division)` | read | no | `machine:read` |
| `division_profit(period)` | read | no | `report:read` |
| `stock_on_hand(commodity)` | read | no | `report:read` |
| `update_booking_status(id, status)` | write | **yes** | `booking:update` |

## Languages

English, Hindi, Bhojpuri and Hinglish conversation. The system prompt carries the business
vocabulary (quintal, bhusa, rotavator, JCB, job card) so the assistant does not translate
trade terms into something the owner would never say.

## Voice

Browser speech recognition for input and speech synthesis for output, with a documented
fallback to text when neither exists. Server-side transcription is a later option, behind
the same provider interface.

## Knowledge

`ai/knowledge/` holds short, factual notes: what each division does, what is *not* offered
(on-site welding), how bookings are confirmed. Business figures never live here — they come
from tools, so the answers cannot go stale.

## Evaluation

`ai/evaluations/` holds question/answer pairs, including the ones that must be refused
("what is the rate for the JCB?" with no rate on record → "the rate has not been set; call
the office"). A change to a prompt is accepted only if the evaluation set still passes.
