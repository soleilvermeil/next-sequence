import OpenAI from "openai";
import { toResponseInputItems } from "openai/lib/responses/ResponseInputItems";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import type { ResponseInputItem } from "openai/resources/responses/responses";
import type { ChatMessage, SequenceState } from "@/lib/types";
import {
  executeSequenceMcpTool,
  SEQUENCE_MCP_TOOLS,
  SYSTEM_PROMPT,
} from "@/lib/ai/sequence-mcp";
import {
  AiConfigError,
  AiUpstreamError,
  createAiClient,
  getAiProviderConfig,
  mapAiUpstreamError,
  type AiProviderConfig,
} from "@/lib/ai/provider";
import { isClarificationForm, type ClarificationForm } from "@/lib/clarification";
import { normalizeDocuments } from "@/lib/documents";
import { recomputeTimes } from "@/lib/sequence";
import { visibleConfigId } from "@/lib/configs";
import { INSTITUTIONAL_FEATURES_ENABLED } from "@/lib/features";
import { institutionalForAi } from "@/lib/institutional";

export type ChatRequestBody = {
  messages: ChatMessage[];
  sequence: SequenceState;
};

export type ChatResponseBody = {
  reply: string;
  sequence: SequenceState;
  form: ClarificationForm | null;
};

const MAX_TOOL_ROUNDS = 12;

export async function runSequenceChat(
  body: ChatRequestBody,
): Promise<ChatResponseBody> {
  if (!body.messages?.length) {
    throw new ChatRequestError("messages are required.");
  }
  if (!body.sequence?.rows?.length) {
    throw new ChatRequestError("sequence with at least one row is required.");
  }

  let config: AiProviderConfig;
  let client: OpenAI;
  try {
    config = getAiProviderConfig();
    client = createAiClient(config);
  } catch (err) {
    if (err instanceof AiConfigError || err instanceof AiUpstreamError) {
      throw err;
    }
    throw err instanceof Error
      ? err
      : new ChatConfigError("Invalid AI provider configuration.");
  }
  const { model } = config;

  let sequence: SequenceState = structuredClone(body.sequence);
  sequence = { ...sequence, rows: recomputeTimes(sequence.rows) };

  const snapshot = {
    title: sequence.title,
    configId: visibleConfigId(sequence.configId),
    rows: sequence.rows.map((r, i) => ({
      index: i,
      id: r.id,
      stage: r.stage ?? "",
      task: r.task ?? "",
      taskObjectives: r.taskObjectives ?? "",
      teacherActions: r.teacherActions ?? "",
      studentsActions: r.studentsActions ?? "",
      remedialMeasures: r.remedialMeasures ?? "",
      workingArrangements: r.workingArrangements ?? "",
      materialsResources: r.materialsResources ?? "",
      recordsEvidence: r.recordsEvidence ?? "",
      duration: r.duration,
      startTime: r.startTime,
      endTime: r.endTime,
      startTimeManual: r.startTimeManual,
      aiComment: r.aiComment,
      documents: normalizeDocuments(r.documents).map((document) => ({
        id: document.id,
        title: document.title,
        content: document.content,
      })),
      ...(INSTITUTIONAL_FEATURES_ENABLED
        ? { institutional: institutionalForAi(r.institutional) }
        : {}),
    })),
  };

  const instructions = `${SYSTEM_PROMPT}

Current sequence snapshot (also available via get_sequence):
${JSON.stringify(snapshot, null, 2)}`;

  try {
    if (config.provider === "lmstudio") {
      return await runWithChatCompletions({
        client,
        model,
        instructions,
        messages: body.messages,
        sequence,
      });
    }

    return await runWithResponsesApi({
      client,
      model,
      instructions,
      messages: body.messages,
      sequence,
    });
  } catch (err) {
    if (
      err instanceof ChatConfigError ||
      err instanceof ChatRequestError ||
      err instanceof ChatUpstreamError ||
      err instanceof AiConfigError ||
      err instanceof AiUpstreamError
    ) {
      throw err;
    }
    throw mapAiUpstreamError(err, config);
  }
}

async function runWithResponsesApi({
  client,
  model,
  instructions,
  messages,
  sequence: initial,
}: {
  client: OpenAI;
  model: string;
  instructions: string;
  messages: ChatMessage[];
  sequence: SequenceState;
}): Promise<ChatResponseBody> {
  let sequence = initial;
  const input: ResponseInputItem[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  let reply = "";
  let form: ClarificationForm | null = null;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await client.responses.create({
      model,
      instructions,
      input,
      tools: SEQUENCE_MCP_TOOLS,
      tool_choice: "auto",
    });

    input.push(...toResponseInputItems(response.output));

    const functionCalls = response.output.filter(
      (item) => item.type === "function_call",
    );

    if (!functionCalls.length) {
      reply = (response.output_text ?? "").trim();
      break;
    }

    // A clarification form ends the turn. Skip any edits bundled with it.
    const clarificationCall = functionCalls.find(
      (call) => call.name === "ask_clarification",
    );
    const calls = clarificationCall ? [clarificationCall] : functionCalls;

    for (const call of calls) {
      const { state: next, result } = executeSequenceMcpTool(
        sequence,
        call.name,
        call.arguments,
      );
      sequence = next;
      input.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(result),
      });
      if (
        call.name === "ask_clarification" &&
        result.ok &&
        isClarificationForm(result.data)
      ) {
        form = result.data;
      }
    }

    if (form) {
      reply = (response.output_text ?? "").trim();
      break;
    }
  }

  return finalizeChatResult(reply, sequence, form);
}

/** LM Studio (and other OpenAI-compatible local servers): Chat Completions + tools. */
async function runWithChatCompletions({
  client,
  model,
  instructions,
  messages,
  sequence: initial,
}: {
  client: OpenAI;
  model: string;
  instructions: string;
  messages: ChatMessage[];
  sequence: SequenceState;
}): Promise<ChatResponseBody> {
  let sequence = initial;
  const tools: ChatCompletionTool[] = SEQUENCE_MCP_TOOLS.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      ...(tool.description != null ? { description: tool.description } : {}),
      parameters: tool.parameters as Record<string, unknown>,
    },
  }));

  const chatMessages: ChatCompletionMessageParam[] = [
    { role: "system", content: instructions },
    ...messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  let reply = "";
  let form: ClarificationForm | null = null;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const completion = await client.chat.completions.create({
      model,
      messages: chatMessages,
      tools,
      tool_choice: "auto",
    });

    const message = completion.choices[0]?.message;
    if (!message) {
      throw new ChatUpstreamError("The local AI returned an empty completion.");
    }

    chatMessages.push(message);

    const toolCalls = message.tool_calls ?? [];
    if (!toolCalls.length) {
      reply = (message.content ?? "").trim();
      break;
    }

    const clarificationCall = toolCalls.find(
      (call) => call.type === "function" && call.function.name === "ask_clarification",
    );
    const calls = clarificationCall ? [clarificationCall] : toolCalls;

    for (const call of calls) {
      if (call.type !== "function") continue;
      const { state: next, result } = executeSequenceMcpTool(
        sequence,
        call.function.name,
        call.function.arguments,
      );
      sequence = next;
      chatMessages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
      if (
        call.function.name === "ask_clarification" &&
        result.ok &&
        isClarificationForm(result.data)
      ) {
        form = result.data;
      }
    }

    if (form) {
      reply = (message.content ?? "").trim();
      break;
    }
  }

  return finalizeChatResult(reply, sequence, form);
}

function finalizeChatResult(
  reply: string,
  sequence: SequenceState,
  form: ClarificationForm | null,
): ChatResponseBody {
  if (form) {
    reply = reply || form.intro;
  } else if (!reply) {
    reply = "Done. I updated the sequence with the tools available.";
  }
  return { reply, sequence, form };
}

export class ChatConfigError extends AiConfigError {}
export class ChatRequestError extends Error {
  status = 400;
}
export class ChatUpstreamError extends AiUpstreamError {}
