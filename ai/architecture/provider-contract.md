# Provider contract

Every provider adapter implements the same narrow surface. Nothing above this line knows
which vendor answered.

```ts
export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  toolCallId?: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>; // JSON Schema
}

export interface ChatRequest {
  messages: ChatMessage[];
  tools: ToolDefinition[];
  locale: "en" | "hi" | "bho" | "hinglish";
  temperature?: number;
  maxTokens?: number;
}

export type ChatChunk =
  | { type: "text"; delta: string }
  | { type: "tool_call"; id: string; name: string; arguments: Record<string, unknown> }
  | { type: "done"; usage?: { inputTokens: number; outputTokens: number } };

export interface AiProvider {
  readonly name: string;
  readonly supportsStreaming: boolean;
  readonly supportsTools: boolean;
  complete(request: ChatRequest): AsyncIterable<ChatChunk>;
}
```

## Rules

1. A provider that cannot do tools must be rejected for tool-using conversations rather
   than silently answering from memory.
2. Timeouts and retries belong in the adapter, not in the domain.
3. Log the provider name, latency and token usage. Never log message content containing a
   customer's phone number.
4. `AI_PROVIDER=none` is a valid configuration: the endpoints return 503 and the admin
   hides the Ask AI entry point.

## Confirmation flow for write tools

```
user asks → model proposes update_booking_status(id, CONFIRMED)
          → API returns a pending action with a human-readable diff
          → UI shows "Change KG-261207-AB12 from PENDING to CONFIRMED? [Confirm] [Cancel]"
          → on confirm, the API executes with the user's own token and permissions
          → the action is written to ai_tool_executions and audit_logs
```
A model may never execute a write without that confirmation step.
