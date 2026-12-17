import { AiConfigError, getAiProviderConfig } from "@/lib/ai/provider";

export const runtime = "nodejs";

/** Public AI setup for the client (privacy banner, no secrets). */
export async function GET() {
  try {
    const config = getAiProviderConfig();
    return Response.json({
      provider: config.provider,
      local: config.local,
    });
  } catch (err) {
    if (err instanceof AiConfigError) {
      return Response.json({ provider: null, local: false });
    }
    throw err;
  }
}
