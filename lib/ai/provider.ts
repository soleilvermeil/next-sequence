import OpenAI from "openai";

export type AiProviderId = "openai" | "lmstudio";

export type AiProviderConfig = {
  provider: AiProviderId;
  /** Server base URL (`…/v1`). Null for the public OpenAI API. */
  baseURL: string | null;
  apiKey: string;
  model: string;
  /** True when inference stays on a local server (LM Studio). */
  local: boolean;
};

/** Placeholder required by the OpenAI client SDK; LM Studio does not authenticate it. */
const LM_STUDIO_SDK_PLACEHOLDER_KEY = "lm-studio";

function trimOrNull(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function parseProvider(raw: string | undefined): AiProviderId {
  const value = raw?.trim().toLowerCase();
  if (!value) {
    throw new AiConfigError(
      'AI_PROVIDER is not set. Use "openai" or "lmstudio" in your .env file.',
    );
  }
  if (value === "lmstudio" || value === "lm-studio" || value === "lm_studio") {
    return "lmstudio";
  }
  if (value === "openai") {
    return "openai";
  }
  throw new AiConfigError(
    `Unknown AI_PROVIDER "${raw?.trim()}". Use "openai" or "lmstudio".`,
  );
}

/** Resolve AI provider settings from environment variables. All provider-specific vars are required. */
export function getAiProviderConfig(): AiProviderConfig {
  const provider = parseProvider(process.env.AI_PROVIDER);

  if (provider === "lmstudio") {
    const baseURL = trimOrNull(process.env.LM_STUDIO_BASE_URL);
    const model = trimOrNull(process.env.LM_STUDIO_MODEL);
    if (!baseURL) {
      throw new AiConfigError(
        "LM_STUDIO_BASE_URL is not set. Example: http://127.0.0.1:1234/v1",
      );
    }
    if (!model) {
      throw new AiConfigError(
        "LM_STUDIO_MODEL is not set. Use the model id shown in LM Studio.",
      );
    }
    return {
      provider,
      baseURL,
      apiKey: LM_STUDIO_SDK_PLACEHOLDER_KEY,
      model,
      local: true,
    };
  }

  const apiKey = trimOrNull(process.env.OPENAI_API_KEY);
  const model = trimOrNull(process.env.OPENAI_MODEL);
  if (!apiKey) {
    throw new AiConfigError(
      "OPENAI_API_KEY is not set. Add it to your .env file, or set AI_PROVIDER=lmstudio for a local server.",
    );
  }
  if (!model) {
    throw new AiConfigError(
      "OPENAI_MODEL is not set. Example: gpt-6-luna",
    );
  }

  return {
    provider: "openai",
    baseURL: null,
    apiKey,
    model,
    local: false,
  };
}

export function createAiClient(config: AiProviderConfig = getAiProviderConfig()): OpenAI {
  return new OpenAI({
    apiKey: config.apiKey,
    ...(config.baseURL ? { baseURL: config.baseURL } : {}),
  });
}

export function mapAiUpstreamError(err: unknown, config: AiProviderConfig): Error {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();
  const unreachable =
    lower.includes("econnrefused") ||
    lower.includes("fetch failed") ||
    lower.includes("enotfound") ||
    lower.includes("network") ||
    lower.includes("connect");

  if (unreachable && config.local) {
    return new AiUpstreamError(
      `Cannot reach LM Studio at ${config.baseURL ?? "unknown"}. ` +
        "Start the server (Developer → Start Server), then check LM_STUDIO_BASE_URL. " +
        "From Docker use http://host.docker.internal:1234/v1.",
    );
  }

  return new AiUpstreamError(
    message || "Unexpected error talking to the AI provider.",
  );
}

export class AiConfigError extends Error {
  status = 503;
}

export class AiUpstreamError extends Error {
  status = 502;
}
