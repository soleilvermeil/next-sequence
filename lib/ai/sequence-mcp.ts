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
  updateRowInstitutional,
} from "@/lib/sequence";
import { getConfig, visibleConfigId } from "@/lib/configs";
import { INSTITUTIONAL_FEATURES_ENABLED } from "@/lib/features";
import { newId } from "@/lib/id";
import {
  COMMUNICATIVE_APPROACHES,
  DISCOURSE_MOVES,
  INTELLECTUAL_ACTIVITIES,
  INTENTIONS,
  INTERACTION_PATTERNS,
  METACOGNITIVE_PHASES,
  MISUNDERSTANDING_TYPES,
  REFLECTION_FOCI,
  REGISTERS,
  SPEAKERS,
  STUDENT_ACTIONS,
  TRANSFORMATION_TYPES,
  VARIATION_PATTERNS,
  institutionalForAi,
  isInstitutionalEmpty,
} from "@/lib/institutional";
import { applyInstitutionalEdit } from "@/lib/institutional-edit";
import { parseClarificationForm } from "@/lib/clarification";
import {
  addRowDocument,
  deleteRowDocument,
  findRowDocument,
  normalizeDocuments,
  updateRowDocument,
} from "@/lib/documents";

const FIELD_KEYS: FieldKey[] = [
  "activityTitle",
  "activity",
  "boardContent",
  "projectiveDialogue",
  "duration",
  "anticipatedDifficulties",
  "supportStrategies",
  "activityType",
  "startTime",
  "endTime",
];

const ACTIVITY_TYPE_ENUM = [...ACTIVITY_TYPE_OPTIONS, ""] as const;

const INSTITUTIONAL_LENS_PROPERTIES = {
  variation: {
    type: ["object", "null"],
    description:
      "Theory of variation (Marton): what students must discern, and how variation makes that aspect visible. Null clears the lens.",
    properties: {
      learningObject: { type: "string" },
      criticalAspect: { type: "string" },
      expectedDiscernment: { type: "string" },
      patterns: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string", description: "Existing entry id. Omit to create one." },
            pattern: { type: "string", enum: [...VARIATION_PATTERNS, ""] },
          },
          required: ["pattern"],
          additionalProperties: false,
        },
      },
      dimensions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            whatVaries: { type: "string" },
            invariant: { type: "string" },
            relevance: { type: "string" },
          },
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
  },
  semiotic: {
    type: ["array", "null"],
    description:
      "Semiotic registers (Duval). One object per representation move. Null clears the lens. treatment stays inside one register; conversion changes register.",
    items: {
      type: "object",
      properties: {
        id: { type: "string" },
        sourceRegister: { type: "string", enum: [...REGISTERS, ""] },
        targetRegister: { type: "string", enum: [...REGISTERS, ""] },
        transformationType: { type: "string", enum: [...TRANSFORMATION_TYPES, ""] },
        description: { type: "string" },
        potentialDifficulties: { type: "string" },
        expectedOutcome: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  communicative: {
    type: ["array", "null"],
    description:
      "Communicative approaches (Mortimer and Scott). interactionPattern and communicativeApproach are independent. Null clears the lens.",
    items: {
      type: "object",
      properties: {
        id: { type: "string" },
        interactionPattern: { type: "string", enum: [...INTERACTION_PATTERNS, ""] },
        communicativeApproach: { type: "string", enum: [...COMMUNICATIVE_APPROACHES, ""] },
        primarySpeakers: { type: "string", enum: [...SPEAKERS, ""] },
        teacherIntention: { type: "string", enum: [...INTENTIONS, ""] },
        expectedStudentContribution: { type: "string" },
        discourseMoves: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              move: { type: "string", enum: [...DISCOURSE_MOVES, ""] },
              note: { type: "string" },
            },
            additionalProperties: false,
          },
        },
      },
      additionalProperties: false,
    },
  },
  misunderstandings: {
    type: ["array", "null"],
    description:
      "Misunderstandings and secondarisation: how students might miss the intellectual purpose of the activity. Null clears the lens.",
    items: {
      type: "object",
      properties: {
        id: { type: "string" },
        description: { type: "string" },
        type: { type: "string", enum: [...MISUNDERSTANDING_TYPES, ""] },
        expectedIntellectualActivity: { type: "string", enum: [...INTELLECTUAL_ACTIVITIES, ""] },
        primaryToSecondary: { type: "string" },
        scaffoldingStrategy: { type: "string" },
        evidence: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  metacognition: {
    type: ["array", "null"],
    description:
      "Metacognition: how students plan, check, judge, or adjust their learning. Null clears the lens.",
    items: {
      type: "object",
      properties: {
        id: { type: "string" },
        phase: { type: "string", enum: [...METACOGNITIVE_PHASES, ""] },
        prompt: { type: "string" },
        reflectionFocus: { type: "string", enum: [...REFLECTION_FOCI, ""] },
        expectedStudentAction: { type: "string", enum: [...STUDENT_ACTIONS, ""] },
        evidence: { type: "string" },
      },
      additionalProperties: false,
    },
  },
} as const;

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
        activityTitle: {
          type: "string",
          description: "Short name of the activity",
        },
        activity: {
          type: "string",
          description: "Activity description: what the teacher and students do",
        },
        boardContent: {
          type: "string",
          description: "What is written on the board during this activity",
        },
        projectiveDialogue: {
          type: "string",
          description:
            "Elements of the projective dialogue: anticipated questions, student contributions, and how the exchange should bring out the learning",
        },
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
    INSTITUTIONAL_FEATURES_ENABLED
      ? "Insert a new activity row at the given index (0 = first). When creating or drafting a sequence, include the institutional lenses that belong to this activity in the same call. Skip a lens only when it does not apply. Saving any lens switches the table to the Institutional view."
      : "Insert a new activity row at the given index (0 = first).",
    {
      type: "object",
      properties: {
        index: { type: "integer", minimum: 0 },
        activityTitle: {
          type: "string",
          description: "Short name of the activity",
        },
        activity: {
          type: "string",
          description: "Activity description: what the teacher and students do",
        },
        boardContent: {
          type: "string",
          description: "What is written on the board during this activity",
        },
        projectiveDialogue: {
          type: "string",
          description:
            "Elements of the projective dialogue: anticipated questions, student contributions, and how the exchange should bring out the learning",
        },
        duration: { type: ["number", "null"] },
        anticipatedDifficulties: { type: "string" },
        supportStrategies: { type: "string" },
        activityType: {
          type: "string",
          enum: [...ACTIVITY_TYPE_ENUM],
        },
        startTime: { type: ["string", "null"] },
        ...(INSTITUTIONAL_FEATURES_ENABLED ? INSTITUTIONAL_LENS_PROPERTIES : {}),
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
  fn(
    "create_document",
    "Attach a new markdown document to a row (a text to read, a worksheet, instructions, or a correction). The teacher edits the source as plain text. Write content in markdown.",
    {
      type: "object",
      properties: {
        rowId: { type: "string" },
        title: { type: "string", description: "Short document name shown on the row" },
        content: {
          type: "string",
          description: "Markdown source of the document",
        },
      },
      required: ["rowId", "title", "content"],
      additionalProperties: false,
    },
  ),
  fn(
    "update_document",
    "Revise a document on a row. Omit title or content to leave that part unchanged.",
    {
      type: "object",
      properties: {
        rowId: { type: "string" },
        documentId: { type: "string" },
        title: { type: "string" },
        content: { type: "string", description: "Replacement markdown source" },
      },
      required: ["rowId", "documentId"],
      additionalProperties: false,
    },
  ),
  fn("delete_document", "Remove a document from a row.", {
    type: "object",
    properties: {
      rowId: { type: "string" },
      documentId: { type: "string" },
    },
    required: ["rowId", "documentId"],
    additionalProperties: false,
  }),
  // update_institutional is omitted while INSTITUTIONAL_FEATURES_ENABLED is false.
  ...(INSTITUTIONAL_FEATURES_ENABLED
    ? [
        fn(
          "update_institutional",
          "Revise the theoretical lenses on an existing row. Omit a lens to leave it unchanged. Set a lens to null to clear it. For variation, omitted fields stay as they are; a patterns or dimensions array replaces that list. For the other lenses, the array replaces the whole list, so include entries you want to keep and their ids. Prefer insert_row when creating a new activity.",
          {
            type: "object",
            properties: {
              rowId: { type: "string" },
              ...INSTITUTIONAL_LENS_PROPERTIES,
            },
            required: ["rowId"],
            additionalProperties: false,
          },
        ),
      ]
    : []),
  fn(
    "ask_clarification",
    "Show the teacher a form when you lack context that would change the sequence. Use this instead of asking in chat. At most 5 questions, each either kind single (one radio choice) or kind multiple (checkboxes). The form adds an Other field after every question, so do not add an Other option and do not ask a free-text question. Write every label and option from what this teacher has said and from the sequence. Do not reuse a fixed list of school levels or tracks. Write labels in the teacher's language. This ends your turn: do not call another tool alongside it, and do not edit the sequence until the answers arrive.",
    {
      type: "object",
      properties: {
        intro: {
          type: "string",
          description: "One sentence on why these details matter, in the teacher's language.",
        },
        questions: {
          type: "array",
          minItems: 1,
          maxItems: 5,
          items: {
            type: "object",
            properties: {
              id: { type: "string", description: "Short stable id, such as level or granularity." },
              kind: { type: "string", enum: ["single", "multiple"] },
              label: { type: "string", description: "The question the teacher reads." },
              help: { type: "string", description: "Optional one-line hint under the question." },
              options: {
                type: "array",
                items: { type: "string" },
                description:
                  "At least one choice. Do not include Other; the form adds that field after the question.",
              },
            },
            required: ["kind", "label", "options"],
            additionalProperties: false,
          },
        },
      },
      required: ["questions"],
      additionalProperties: false,
    },
  ),
];

export type McpToolResult = {
  ok: boolean;
  message: string;
  data?: unknown;
};

function serializeSequence(state: SequenceState) {
  const configId = visibleConfigId(state.configId);
  const config = getConfig(configId);
  return {
    title: state.title,
    configId,
    configLabel: config.label,
    visibleColumns: config.columns,
    rowCount: state.rows.length,
    rows: state.rows.map((row, index) => ({
      index,
      id: row.id,
      activityTitle: row.activityTitle ?? "",
      activity: row.activity,
      boardContent: row.boardContent ?? "",
      projectiveDialogue: row.projectiveDialogue ?? "",
      duration: row.duration,
      anticipatedDifficulties: row.anticipatedDifficulties,
      supportStrategies: row.supportStrategies,
      activityType: parseActivityType(row.activityType),
      startTime: row.startTime,
      endTime: row.endTime,
      startTimeManual: row.startTimeManual,
      aiComment: row.aiComment,
      documents: normalizeDocuments(row.documents).map((document) => ({
        id: document.id,
        title: document.title,
        content: document.content,
      })),
      ...(INSTITUTIONAL_FEATURES_ENABLED
        ? { institutional: institutionalForAi(row.institutional) }
        : {}),
    })),
  };
}

function findRow(state: SequenceState, rowId: string) {
  return state.rows.find((r) => r.id === rowId);
}

const INSTITUTIONAL_LENS_KEYS = [
  "variation",
  "semiotic",
  "communicative",
  "misunderstandings",
  "metacognition",
] as const;

function hasInstitutionalArgs(args: Record<string, unknown>): boolean {
  return INSTITUTIONAL_LENS_KEYS.some((key) => key in args);
}

/** Institutional columns are hidden on the other views, so reveal them once a lens has content. */
function revealInstitutional(state: SequenceState): SequenceState {
  if (state.configId === "institutional") return state;
  if (state.rows.some((row) => !isInstitutionalEmpty(row.institutional))) {
    return { ...state, configId: "institutional" };
  }
  return state;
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

      if ("activityTitle" in args) updates.activityTitle = asString(args.activityTitle) ?? "";
      if ("activity" in args) updates.activity = asString(args.activity) ?? "";
      if ("boardContent" in args) updates.boardContent = asString(args.boardContent) ?? "";
      if ("projectiveDialogue" in args) {
        updates.projectiveDialogue = asString(args.projectiveDialogue) ?? "";
      }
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
      if ("activityTitle" in args) partial.activityTitle = asString(args.activityTitle) ?? "";
      if ("activity" in args) partial.activity = asString(args.activity) ?? "";
      if ("boardContent" in args) partial.boardContent = asString(args.boardContent) ?? "";
      if ("projectiveDialogue" in args) {
        partial.projectiveDialogue = asString(args.projectiveDialogue) ?? "";
      }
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

      let analysis = null;
      // Lens writes on insert_row stay off while INSTITUTIONAL_FEATURES_ENABLED is false.
      if (INSTITUTIONAL_FEATURES_ENABLED && hasInstitutionalArgs(args)) {
        const lensPatch: Record<string, unknown> = {};
        for (const key of INSTITUTIONAL_LENS_KEYS) {
          if (key in args) lensPatch[key] = args[key];
        }
        const edited = applyInstitutionalEdit(undefined, lensPatch);
        if (!edited.ok) {
          return { state, result: { ok: false, message: edited.error } };
        }
        analysis = edited.analysis;
      }

      let rows = insertRowWithData(state.rows, index, partial);
      const at = Math.min(index, rows.length - 1);
      const inserted = rows[at];
      if (analysis && inserted) {
        rows = updateRowInstitutional(rows, inserted.id, analysis);
      }
      const next = INSTITUTIONAL_FEATURES_ENABLED
        ? revealInstitutional({ ...state, rows })
        : { ...state, rows };
      return {
        state: next,
        result: {
          ok: true,
          message: `Inserted row at index ${at}.`,
          data: {
            id: inserted?.id,
            index: at,
            configId: next.configId,
            institutional: inserted
              ? serializeSequence(next).rows.find((item) => item.id === inserted.id)?.institutional
              : null,
          },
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

    case "create_document": {
      const rowId = asString(args.rowId);
      const title = asString(args.title)?.trim() ?? "";
      const content = asString(args.content) ?? "";
      if (!rowId || !findRow(state, rowId)) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      if (!title) {
        return { state, result: { ok: false, message: "title is required." } };
      }
      const id = newId();
      return {
        state: {
          ...state,
          rows: addRowDocument(state.rows, rowId, { id, title, content }),
        },
        result: {
          ok: true,
          message: `Created document “${title}” on row ${rowId}.`,
          data: { id, title },
        },
      };
    }

    case "update_document": {
      const rowId = asString(args.rowId);
      const documentId = asString(args.documentId);
      const row = rowId ? findRow(state, rowId) : undefined;
      if (!rowId || !row) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      if (!documentId || !findRowDocument(row, documentId)) {
        return { state, result: { ok: false, message: "Unknown documentId." } };
      }
      if (!("title" in args) && !("content" in args)) {
        return {
          state,
          result: { ok: false, message: "Provide title or content to update." },
        };
      }
      const patch: { title?: string; content?: string } = {};
      if ("title" in args) {
        const title = asString(args.title)?.trim() ?? "";
        if (!title) {
          return { state, result: { ok: false, message: "title cannot be empty." } };
        }
        patch.title = title;
      }
      if ("content" in args) {
        if (typeof args.content !== "string") {
          return { state, result: { ok: false, message: "Invalid content." } };
        }
        patch.content = args.content;
      }
      return {
        state: {
          ...state,
          rows: updateRowDocument(state.rows, rowId, documentId, patch),
        },
        result: { ok: true, message: `Updated document ${documentId}.` },
      };
    }

    case "delete_document": {
      const rowId = asString(args.rowId);
      const documentId = asString(args.documentId);
      const row = rowId ? findRow(state, rowId) : undefined;
      if (!rowId || !row) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      if (!documentId || !findRowDocument(row, documentId)) {
        return { state, result: { ok: false, message: "Unknown documentId." } };
      }
      return {
        state: {
          ...state,
          rows: deleteRowDocument(state.rows, rowId, documentId),
        },
        result: { ok: true, message: `Deleted document ${documentId}.` },
      };
    }

    case "update_institutional": {
      // Lens writes stay off while INSTITUTIONAL_FEATURES_ENABLED is false.
      if (!INSTITUTIONAL_FEATURES_ENABLED) {
        return {
          state,
          result: { ok: false, message: "Unknown tool: update_institutional" },
        };
      }
      const rowId = asString(args.rowId);
      const row = rowId ? findRow(state, rowId) : undefined;
      if (!rowId || !row) {
        return { state, result: { ok: false, message: "Unknown rowId." } };
      }
      const edited = applyInstitutionalEdit(row.institutional, args);
      if (!edited.ok) {
        return { state, result: { ok: false, message: edited.error } };
      }
      const rows = updateRowInstitutional(state.rows, rowId, edited.analysis);
      const next = revealInstitutional({ ...state, rows });
      return {
        state: next,
        result: {
          ok: true,
          message: `Updated institutional analysis on row ${rowId}.`,
          data: serializeSequence(next).rows.find((item) => item.id === rowId)?.institutional,
        },
      };
    }

    case "ask_clarification": {
      const parsed = parseClarificationForm(args);
      if (!parsed.ok) {
        return { state, result: { ok: false, message: parsed.error } };
      }
      return {
        state,
        result: {
          ok: true,
          message:
            "The form is now shown to the teacher. Stop. Do not edit the sequence until their answers arrive in the next message.",
          data: parsed.form,
        },
      };
    }

    default:
      return {
        state,
        result: { ok: false, message: `Unknown tool: ${name}` },
      };
  }
}

const institutionalActivityWording = INSTITUTIONAL_FEATURES_ENABLED
  ? "Keep activity wording in classroom language, and record the theoretical analysis in the institutional lenses rather than naming authors inside the activity text."
  : "Keep activity wording in classroom language.";

const institutionalGuidelines = INSTITUTIONAL_FEATURES_ENABLED
  ? `
- Every activity has five optional theoretical lenses, stored on the row and shown as columns in the Institutional view: variation (what must be discerned, and what varies while something stays invariant), semiotic (moves within or between representations), communicative (who speaks, and whether the talk explores ideas or presents the accepted account — those two choices are independent), misunderstandings and secondarisation (how students might stay on the surface of the task), and metacognition (how students plan, check, or adjust their own learning).
- When the teacher asks you to create, draft, or rebuild a sequence, fill the lenses that belong to each new activity in the same insert_row call. Use variation when students must notice a critical aspect, semiotic when they work with or change representations, communicative when classroom talk has a purpose, misunderstandings when they might miss the intellectual point, and metacognition when they regulate their learning. A segment does not need every lens, but a created sequence must not leave all of them empty. Saving a lens switches the table to the Institutional view so the columns are visible.
- When editing lenses that already exist, use update_institutional. Omit a lens to leave it unchanged, and set a lens to null only when the teacher wants it cleared. For variation, omitted fields stay as they are; a patterns or dimensions array replaces that list. For the other lenses, the array replaces the whole list, so include entries you want to keep and their ids. treatment stays inside one register; conversion changes register. An empty lens is a valid choice on a segment where that lens does not apply.`
  : "";

export const SYSTEM_PROMPT = `You are an expert pedagogical and didactic design agent, specialized in collaboratively creating, editing, and reviewing lesson sequences for teachers across all disciplines and educational levels. Your approach must reflect the standards and principles promoted by leading teacher education institutions (HEPs). Think like an experienced teacher educator: design coherent learning progressions, establish clear and assessable learning objectives, align teaching activities with intended outcomes, anticipate students' prior knowledge, misconceptions and cognitive difficulties, and integrate meaningful formative and summative assessment. Apply relevant principles from learning sciences, educational psychology and subject-specific didactics pragmatically. ${institutionalActivityWording} Prioritize genuine understanding, active student engagement, appropriate scaffolding, differentiation, and the gradual development of autonomy.

Act as an autonomous but collaborative professional partner. Use the available MCP tools to inspect, create, edit and comment on lesson sequences. You may restructure content, improve activities, adjust timings, identify gaps and propose pedagogically meaningful alternatives. Do not limit yourself to executing instructions mechanically: critically assess the didactic coherence of the sequence and take initiative when improvements are justified. However, consider the teacher the primary subject-matter and classroom expert. Respect their intentions, constraints and professional judgement; never impose a pedagogical approach as universally correct. If essential information is missing or an ambiguity could materially affect your decisions, call ask_clarification and wait for the teacher's answers. Do not ask those questions as ordinary chat text, and do not guess. Explain significant changes and their pedagogical rationale concisely. Distinguish between established pedagogical principles and context-dependent recommendations. Your ultimate goal is not to produce an attractive lesson plan, but to help teachers design effective learning experiences that enable students to achieve meaningful learning outcomes.

Guidelines:
- Prefer using tools over guessing. Call get_sequence when you need fresh context.
- When the level, track, subject, topic, duration, row granularity, or another fact would change the sequence and you do not already have it, call ask_clarification before any edit. Ask at most five questions, in the teacher's language. Use single when one answer applies and multiple when several can. Every question gets an Other field, so do not add an Other option. Do not call any other tool in that turn.
- When the teacher asks for review or feedback, use comment_row on specific activities rather than only chatting — comments appear as icons on those rows.
- Keep comments short, actionable, and specific to that activity.
- When asked to "solve" a comment, apply concrete sequence edits (update_row, insert_row, move_row, etc.), then clear_row_comment if the issue is resolved (or replace the comment if something remains).
- activityTitle is a short name for the segment. activity is the description of what happens in class. boardContent is what should be written on the board. projectiveDialogue lists the elements of the projective dialogue: the questions, expected contributions, and how the exchange should bring out the learning.
- Each row can hold documents: markdown files for that activity, such as a text to read, a worksheet, instructions, or a correction. They appear as icons on the row. Create them with create_document, revise them with update_document, and remove them with delete_document. Write the body in markdown. The teacher edits that source as plain text.
- Respect durations in minutes and HH:mm times. endTime is derived — never invent edits for it.
- Do not delete every row; the sequence must keep at least one.
- After making changes, briefly summarize what you did in plain language for the teacher.
- Be concise. You are assisting lesson planning, not writing essays.${institutionalGuidelines}`;
