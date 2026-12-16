import OpenAI from "openai";
import { toResponseInputItems } from "openai/lib/responses/ResponseInputItems";
import type { ResponseInputItem } from "openai/resources/responses/responses";
import type { ChatMessage, SequenceState } from "@/lib/types";
import {
  executeSequenceMcpTool,
  SEQUENCE_MCP_TOOLS,
  SYSTEM_PROMPT,
} from "@/lib/ai/sequence-mcp";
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
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new ChatConfigError(
      "OPENAI_API_KEY is not set. Add it to your .env file and restart the dev server.",
    );
  }

  if (!body.messages?.length) {
    throw new ChatRequestError("messages are required.");
  }
  if (!body.sequence?.rows?.length) {
    throw new ChatRequestError("sequence with at least one row is required.");
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-6-luna";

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

  const input: ResponseInputItem[] = body.messages.map((m) => ({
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
    const clarificationCall = functionCalls.find((call) => call.name === "ask_clarification");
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
      if (call.name === "ask_clarification" && result.ok && isClarificationForm(result.data)) {
        form = result.data;
      }
    }

    if (form) {
      reply = (response.output_text ?? "").trim();
      break;
    }
  }

  if (form) {
    reply = reply || form.intro;
  } else if (!reply) {
    reply = "Done. I updated the sequence with the tools available.";
  }

  return { reply, sequence, form };
}

export class ChatConfigError extends Error {
  status = 503;
}
export class ChatRequestError extends Error {
  status = 400;
}
export class ChatUpstreamError extends Error {
  status = 502;
}
