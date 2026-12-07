# Providers

No adapter is implemented yet. This file records the decisions the first one must respect.

| Provider | Status | Notes |
|---|---|---|
| `none` (default) | active | AI endpoints return 503 with a clear message |
| OpenAI-compatible | planned | covers OpenAI and most Indian resellers with the same API shape |
| Anthropic | planned | strong multilingual behaviour; tools supported |
| Sarvam | planned | Indic-first models and speech, useful for Bhojpuri and Hindi voice |
| Local (llama.cpp/Ollama) | planned | offline evaluation runs, no data leaving the machine |

## Choosing

- Text assistant in Hindi/Bhojpuri: a provider with good Indic coverage; test with
  `evaluations/qa-set.json` before committing.
- Voice: browser speech synthesis for output first (free, no data leaving the device),
  then a server-side option if quality is not enough.

## Configuration

```
AI_PROVIDER=none|openai|anthropic|sarvam|custom
AI_API_KEY=
AI_MODEL=
AI_BASE_URL=
```

The API must start with `AI_PROVIDER=none` and must not fail when the key is absent.
