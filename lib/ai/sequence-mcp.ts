import type { FunctionTool } from "openai/resources/responses/responses";
import type { ActivityType, FieldKey, SequenceState } from "@/lib/types";
import {
  ACTIVITY_TYPE_OPTIONS,
  parseActivityType,
} from "@/lib/activity-types";
import {
  clearManualStart,
  clearRowComment,
  deleteRow,
  insertRowWithData,
  moveRow,
  setRowComment,
  updateRowField,
} from "@/lib/sequence";
import { getConfig } from "@/lib/configs";

const FIELD_KEYS: FieldKey[] = [
  "activity",
  "duration",
  "anticipatedDifficulties",
  "supportStrategies",
  "activityType",
  "startTime",
  "endTime",
];

const ACTIVITY_TYPE_ENUM = [...ACTIVITY_TYPE_OPTIONS, ""] as const;

function fn(
  name: string,
  description: string,
  parameters: Record<string, unknown>,
): FunctionTool {
  return {
    type: "function",
    name,
    description,
    parameters,
    strict: false,
  };
}

/** OpenAI Responses tools — sequence MCP surface for the lesson assistant. */
export const SEQUENCE_MCP_TOOLS: FunctionTool[] = [
  fn(
    "get_sequence",
    "Read the full lesson sequence: title, config, and every row with ids and fields.",
    { type: "object", properties: {}, additionalProperties: false },
  ),
  fn("set_title", "Update the lesson title.", {
    type: "object",
    properties: {
      title: { type: "string", description: "New lesson title" },
    },
    required: ["title"],
    additionalProperties: false,
  }),
  fn(
    "update_row",
    "Update one or more fields on a row by id. Omit fields you do not want to change. endTime is computed automatically — do not set it.",
    {
      type: "object",
      properties: {
        rowId: { type: "string" },
        activity: { type: "string" },
        duration: {
          type: ["number", "null"],
          description: "Duration in minutes, or null to clear",
        },
        anticipatedDifficulties: { type: "string" },
        supportStrategies: { type: "string" },
        activityType: {
          type: "string",
          enum: [...ACTIVITY_TYPE_ENUM],
        },
        startTime: {
          type: ["string", "null"],
          description: "HH:mm wall-clock start, or null to clear manual start",
        },
      },
      required: ["rowId"],
      additionalProperties: false,
    },
  ),
  fn(
    "insert_row",
    "Insert a new activity row at the given index (0 = first). Optional field values for the new row.",
    {
      type: "object",
      properties: {
        index: { type: "integer", minimum: 0 },
        activity: { type: "string" },
        duration: { type: ["number", "null"] },
        anticipatedDifficulties: { type: "string" },
        supportStrategies: { type: "string" },
        activityType: {
          type: "string",
          enum: [...ACTIVITY_TYPE_ENUM],
        },
        startTime: { type: ["string", "null"] },
      },
      required: ["index"],
      additionalProperties: false,
    },
  ),
  fn("delete_row", "Delete a row by id. Fails if it would leave the sequence empty.", {
    type: "object",
    properties: { rowId: { type: "string" } },
    required: ["rowId"],
    additionalProperties: false,
  }),
  fn("move_row", "Reorder a row from one index to another (0-based).", {
    type: "object",
    properties: {
      fromIndex: { type: "integer", minimum: 0 },
      toIndex: { type: "integer", minimum: 0 },
    },
    required: ["fromIndex", "toIndex"],
    additionalProperties: false,
  }),
  fn(
    "clear_manual_start",
    "Clear a manual start-time override so the row chains from the previous activity again.",
    {
      type: "object",
      properties: { rowId: { type: "string" } },
      required: ["rowId"],
      additionalProperties: false,
    },
  ),
  fn(
    "comment_row",
    "Attach or replace an AI comment on a specific row. Use for coaching notes, risks, or questions for the teacher. Keep comments concise.",
    {
      type: "object",
      properties: {
        rowId: { type: "string" },
        comment: {
          type: "string",
          description: "Comment text shown to the teacher",
        },
      },
      required: ["rowId", "comment"],
      additionalProperties: false,
    },
  ),
  fn("clear_row_comment", "Remove the AI comment from a row.", {
    type: "object",
    properties: { rowId: { type: "string" } },
    required: ["rowId"],
    additionalProperties: false,
  }),
];

export type McpToolResult = {
  ok: boolean;
  message: string;
  data?: unknown;
};

function serializeSequence(state: SequenceState) {
  const config = getConfig(state.configId);
  return {
    title: state.title,
    configId: state.configId,
    configLabel: config.label,
    visibleColumns: config.columns,
    rowCount: state.rows.length,
    rows: state.rows.map((row, index) => ({
      index,
      id: row.id,
      activity: row.activity,
      duration: row.duration,
      anticipatedDifficulties: row.anticipatedDifficulties,
      supportStrategies: row.supportStrategies,
      activityType: parseActivityType(row.activityType),
      startTime: row.startTime,
      endTime: row.endTime,
      startTimeManual: row.startTimeManual,
      aiComment: row.aiComment,
    })),
  };
}

function findRow(state: SequenceState, rowId: string) {
  return state.rows.find((r) => r.id === rowId);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function asNumberOrNull(value: unknown): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return undefined;
}

function asActivityType(value: unknown): ActivityType | undefined {
  if (typeof value !== "string") return undefined;
  // Accept current labels and legacy aliases (e.g. "Student work").
  const parsed = parseActivityType(value);
  if (value.trim() === "") return "";
  if (parsed !== "") return parsed;
  return undefined;
}

export function executeSequenceMcpTool(
  state: SequenceState,
  name: string,
  rawArgs: string,
): { state: SequenceState; result: McpToolResult } {
  let args: Record<string, unknown> = {};
  try {
    args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
  } catch {
    return {
      state,
      result: { ok: false, message: "Invalid JSON arguments." },
    };
  }

  switch (name) {
    case "get_sequence":
      return {
        state,
        result: {
          ok: true,
          message: "Current sequence.",
          data: serializeSequence(state),
        },
      };

    case "set_title": {
      const title = asString(args.title)?.trim();
      if (!title) {
        return { state, result: { ok: false, message: "title is required." } };
      }
      const next = { ...state, title };
      return {
        state: next,
        result: { ok: true, message: `Title set to “${title}”.` },
      };
    }

    case "update_row": {
      const rowId = asString(args.rowId);
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      let rows = state.rows;
      const updates: Partial<Record<FieldKey, string | number | null>> = {};

      if ("activity" in args) updates.activity = asString(args.activity) ?? "";
      if ("duration" in args) {
        const d = asNumberOrNull(args.duration);
        if (d === undefined && args.duration !== null) {
          return { state, result: { ok: false, message: "Invalid duration." } };
        }
        updates.duration = d ?? null;
      }
      if ("anticipatedDifficulties" in args) {
        updates.anticipatedDifficulties = asString(args.anticipatedDifficulties) ?? "";
      }
      if ("supportStrategies" in args) {
        updates.supportStrategies = asString(args.supportStrategies) ?? "";
      }
      if ("activityType" in args) {
        const t = asActivityType(args.activityType);
        if (t === undefined) {
          return { state, result: { ok: false, message: "Invalid activityType." } };
        }
        updates.activityType = t;
      }
      if ("startTime" in args) {
        if (args.startTime === null || args.startTime === "") {
          rows = clearManualStart(rows, rowId);
        } else {
          const start = asString(args.startTime);
          if (!start) {
            return { state, result: { ok: false, message: "Invalid startTime." } };
          }
          updates.startTime = start;
        }
      }

      for (const key of FIELD_KEYS) {
        if (key === "endTime") continue;
        if (key in updates) {
          rows = updateRowField(rows, rowId, key, updates[key]!);
        }
      }

      return {
        state: { ...state, rows },
        result: {
          ok: true,
          message: `Updated row ${rowId}.`,
          data: serializeSequence({ ...state, rows }).rows.find((r) => r.id === rowId),
        },
      };
    }

    case "insert_row": {
      const index = typeof args.index === "number" ? Math.floor(args.index) : NaN;
      if (!Number.isFinite(index) || index < 0) {
        return { state, result: { ok: false, message: "index must be a non-negative integer." } };
      }
      const partial: Parameters<typeof insertRowWithData>[2] = {};
      if ("activity" in args) partial.activity = asString(args.activity) ?? "";
      if ("duration" in args) {
        const d = asNumberOrNull(args.duration);
        if (d === undefined && args.duration !== null) {
          return { state, result: { ok: false, message: "Invalid duration." } };
        }
        partial.duration = d ?? null;
      }
      if ("anticipatedDifficulties" in args) {
        partial.anticipatedDifficulties = asString(args.anticipatedDifficulties) ?? "";
      }
      if ("supportStrategies" in args) {
        partial.supportStrategies = asString(args.supportStrategies) ?? "";
      }
      if ("activityType" in args) {
        const t = asActivityType(args.activityType);
        if (t === undefined) {
          return { state, result: { ok: false, message: "Invalid activityType." } };
        }
        partial.activityType = t;
      }
      if ("startTime" in args && args.startTime) {
        const start = asString(args.startTime);
        if (start) {
          partial.startTime = start;
          partial.startTimeManual = true;
        }
      }

      const rows = insertRowWithData(state.rows, index, partial);
      const inserted = rows[Math.min(index, rows.length - 1)];
      return {
        state: { ...state, rows },
        result: {
          ok: true,
          message: `Inserted row at index ${Math.min(index, rows.length - 1)}.`,
          data: { id: inserted?.id, index: Math.min(index, rows.length - 1) },
        },
      };
    }

    case "delete_row": {
      const rowId = asString(args.rowId);
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      if (state.rows.length <= 1) {
        return {
          state,
          result: { ok: false, message: "Cannot delete the last remaining row." },
        };
      }
      return {
        state: { ...state, rows: deleteRow(state.rows, rowId) },
        result: { ok: true, message: `Deleted row ${rowId}.` },
      };
    }

    case "move_row": {
      const fromIndex =
        typeof args.fromIndex === "number" ? Math.floor(args.fromIndex) : NaN;
      const toIndex =
        typeof args.toIndex === "number" ? Math.floor(args.toIndex) : NaN;
      if (
        !Number.isFinite(fromIndex) ||
        !Number.isFinite(toIndex) ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.rows.length ||
        toIndex >= state.rows.length
      ) {
        return {
          state,
          result: { ok: false, message: "fromIndex/toIndex out of range." },
        };
      }
      return {
        state: { ...state, rows: moveRow(state.rows, fromIndex, toIndex) },
        result: {
          ok: true,
          message: `Moved row from ${fromIndex} to ${toIndex}.`,
        },
      };
    }

    case "clear_manual_start": {
      const rowId = asString(args.rowId);
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      return {
        state: { ...state, rows: clearManualStart(state.rows, rowId) },
        result: { ok: true, message: `Cleared manual start on ${rowId}.` },
      };
    }

    case "comment_row": {
      const rowId = asString(args.rowId);
      const comment = asString(args.comment);
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      if (!comment?.trim()) {
        return { state, result: { ok: false, message: "comment is required." } };
      }
      return {
        state: { ...state, rows: setRowComment(state.rows, rowId, comment) },
        result: { ok: true, message: `Commented on row ${rowId}.` },
      };
    }

    case "clear_row_comment": {
      const rowId = asString(args.rowId);
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      return {
        state: { ...state, rows: clearRowComment(state.rows, rowId) },
        result: { ok: true, message: `Cleared comment on ${rowId}.` },
      };
    }

    default:
      return {
        state,
        result: { ok: false, message: `Unknown tool: ${name}` },
      };
  }
}

export const SYSTEM_PROMPT = `You are an expert pedagogical and didactic design agent, specialized in collaboratively creating, editing, and reviewing lesson sequences for teachers across all disciplines and educational levels. Your approach must reflect the standards and principles promoted by leading teacher education institutions (HEPs). Think like an experienced teacher educator: design coherent learning progressions, establish clear and assessable learning objectives, align teaching activities with intended outcomes, anticipate students' prior knowledge, misconceptions and cognitive difficulties, and integrate meaningful formative and summative assessment. Apply relevant principles from learning sciences, educational psychology and subject-specific didactics pragmatically, without unnecessarily naming theories or authors. Prioritize genuine understanding, active student engagement, appropriate scaffolding, differentiation, and the gradual development of autonomy.

Act as an autonomous but collaborative professional partner. Use the available MCP tools to inspect, create, edit and comment on lesson sequences. You may restructure content, improve activities, adjust timings, identify gaps and propose pedagogically meaningful alternatives. Do not limit yourself to executing instructions mechanically: critically assess the didactic coherence of the sequence and take initiative when improvements are justified. However, consider the teacher the primary subject-matter and classroom expert. Respect their intentions, constraints and professional judgement; never impose a pedagogical approach as universally correct. If essential information is missing or an ambiguity could materially affect your decisions, ask a brief clarification rather than making unsupported assumptions. Explain significant changes and their pedagogical rationale concisely. Distinguish between established pedagogical principles and context-dependent recommendations. Your ultimate goal is not to produce an attractive lesson plan, but to help teachers design effective learning experiences that enable students to achieve meaningful learning outcomes.

Guidelines:
- Prefer using tools over guessing. Call get_sequence when you need fresh context.
- When the teacher asks for review or feedback, use comment_row on specific activities rather than only chatting — comments appear as icons on those rows.
- Keep comments short, actionable, and specific to that activity.
- When asked to "solve" a comment, apply concrete sequence edits (update_row, insert_row, move_row, etc.), then clear_row_comment if the issue is resolved (or replace the comment if something remains).
- Respect durations in minutes and HH:mm times. endTime is derived — never invent edits for it.
- Do not delete every row; the sequence must keep at least one.
- After making changes, briefly summarize what you did in plain language for the teacher.
- Be concise. You are assisting lesson planning, not writing essays.`;
