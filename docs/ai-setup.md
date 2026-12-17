# AI setup

The lesson assistant needs an AI provider. Set **`AI_PROVIDER`** in `.env`, then only the variables for that provider. There are no code defaults for model or LM Studio URL — missing values fail with a clear error.

Copy `.env.example` if you do not have a `.env` yet. Restart the Next.js server after any change.

## OpenAI (cloud)

```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-6-luna
```

Do not set `LM_STUDIO_*` variables in this mode.

## LM Studio (local)

No OpenAI account or `OPENAI_*` variables.

1. Install [LM Studio](https://lmstudio.ai/).
2. Load a model that supports **tool / function calling**.
3. Start the local server (**Developer → Start Server**).
4. Put the server URL and model id in `.env`:

```env
AI_PROVIDER=lmstudio
LM_STUDIO_BASE_URL=http://127.0.0.1:1234/v1
LM_STUDIO_MODEL=your-model-id
```

Use the port and model id shown in LM Studio (the port is often `1234`, but not always).

Prefer a model with a large enough context window. The assistant sends the system prompt, the full sequence, and tool schemas; small contexts (for example 8k) can return `exceed_context_size_error`.

### LM Studio from Docker

If the app runs in Docker and LM Studio runs on the host machine:

```env
LM_STUDIO_BASE_URL=http://host.docker.internal:1234/v1
```

See [Docker & ngrok](docker.md) for the full stack setup.
