import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { FunctionTool } from "openai/resources/responses/responses";
import type { FieldKey, SequenceState } from "@/lib/types";
import {
  clearManualStart,
  clearRowComment,
  deleteRow,
  insertRowWithData,
  moveRow,
  parseDurationFromStage,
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
  "stage",
  "task",
  "taskObjectives",
  "teacherActions",
  "studentsActions",
  "remedialMeasures",
  "workingArrangements",
  "materialsResources",
  "recordsEvidence",
  // Legacy / timing fields — still writable for teleprompter and import compat.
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

const LESSON_PLAN_ROW_PROPERTIES = {
  stage: {
    type: "string",
    description:
      'Stage with approximate duration, e.g. "10 min — Review" or "5–10 minutes — First phase"',
  },
  task: {
    type: "string",
    description: "Brief description of the main pedagogical activity",
  },
  taskObjectives: {
    type: "string",
    description: "Pedagogical purpose of the stage (why it is included)",
  },
  teacherActions: {
    type: "string",
    description: "Concrete actions performed by the teacher",
  },
  studentsActions: {
    type: "string",
    description: "Concrete, observable student actions",
  },
  remedialMeasures: {
    type: "string",
    description:
      "Potential difficulties and concrete interventions; bullet lists when several",
  },
  workingArrangements: {
    type: "string",
    description:
      "Pedagogical / social organisation (e.g. group work, whole-class discussion)",
  },
  materialsResources: {
    type: "string",
    description: "Physical, technical, and pedagogical resources required",
  },
  recordsEvidence: {
    type: "string",
    description: "Concrete records or outputs that document the work",
  },
  duration: {
    type: ["number", "null"],
    description:
      "Numeric duration in minutes for teleprompter timing (also inferred from stage when omitted)",
  },
  startTime: {
    type: ["string", "null"],
    description: "HH:mm wall-clock start, or null to clear manual start",
  },
} as const;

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
    "Update one or more fields on a row by id. Omit fields you do not want to change. Prefer the nine lesson-plan fields (stage, task, taskObjectives, teacherActions, studentsActions, remedialMeasures, workingArrangements, materialsResources, recordsEvidence). endTime is computed automatically — do not set it.",
    {
      type: "object",
      properties: {
        rowId: { type: "string" },
        ...LESSON_PLAN_ROW_PROPERTIES,
      },
      required: ["rowId"],
      additionalProperties: false,
    },
  ),
  fn(
    "insert_row",
    INSTITUTIONAL_FEATURES_ENABLED
      ? "Insert a new lesson-plan stage at the given index (0 = first). Fill the nine lesson-plan fields. When creating or drafting a sequence, include the institutional lenses that belong to this stage in the same call. Skip a lens only when it does not apply. Saving any lens switches the table to the Institutional view."
      : "Insert a new lesson-plan stage at the given index (0 = first). Fill the nine lesson-plan fields.",
    {
      type: "object",
      properties: {
        index: { type: "integer", minimum: 0 },
        ...LESSON_PLAN_ROW_PROPERTIES,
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
      stage: row.stage ?? "",
      task: row.task ?? "",
      taskObjectives: row.taskObjectives ?? "",
      teacherActions: row.teacherActions ?? "",
      studentsActions: row.studentsActions ?? "",
      remedialMeasures: row.remedialMeasures ?? "",
      workingArrangements: row.workingArrangements ?? "",
      materialsResources: row.materialsResources ?? "",
      recordsEvidence: row.recordsEvidence ?? "",
      duration: row.duration,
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

      if ("stage" in args) updates.stage = asString(args.stage) ?? "";
      if ("task" in args) updates.task = asString(args.task) ?? "";
      if ("taskObjectives" in args) {
        updates.taskObjectives = asString(args.taskObjectives) ?? "";
      }
      if ("teacherActions" in args) {
        updates.teacherActions = asString(args.teacherActions) ?? "";
      }
      if ("studentsActions" in args) {
        updates.studentsActions = asString(args.studentsActions) ?? "";
      }
      if ("remedialMeasures" in args) {
        updates.remedialMeasures = asString(args.remedialMeasures) ?? "";
      }
      if ("workingArrangements" in args) {
        updates.workingArrangements = asString(args.workingArrangements) ?? "";
      }
      if ("materialsResources" in args) {
        updates.materialsResources = asString(args.materialsResources) ?? "";
      }
      if ("recordsEvidence" in args) {
        updates.recordsEvidence = asString(args.recordsEvidence) ?? "";
      }
      if ("duration" in args) {
        const d = asNumberOrNull(args.duration);
        if (d === undefined && args.duration !== null) {
          return { state, result: { ok: false, message: "Invalid duration." } };
        }
        updates.duration = d ?? null;
      } else if ("stage" in args) {
        const inferred = parseDurationFromStage(asString(args.stage) ?? "");
        if (inferred != null) updates.duration = inferred;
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
      if ("stage" in args) partial.stage = asString(args.stage) ?? "";
      if ("task" in args) partial.task = asString(args.task) ?? "";
      if ("taskObjectives" in args) {
        partial.taskObjectives = asString(args.taskObjectives) ?? "";
      }
      if ("teacherActions" in args) {
        partial.teacherActions = asString(args.teacherActions) ?? "";
      }
      if ("studentsActions" in args) {
        partial.studentsActions = asString(args.studentsActions) ?? "";
      }
      if ("remedialMeasures" in args) {
        partial.remedialMeasures = asString(args.remedialMeasures) ?? "";
      }
      if ("workingArrangements" in args) {
        partial.workingArrangements = asString(args.workingArrangements) ?? "";
      }
      if ("materialsResources" in args) {
        partial.materialsResources = asString(args.materialsResources) ?? "";
      }
      if ("recordsEvidence" in args) {
        partial.recordsEvidence = asString(args.recordsEvidence) ?? "";
      }
      if ("duration" in args) {
        const d = asNumberOrNull(args.duration);
        if (d === undefined && args.duration !== null) {
          return { state, result: { ok: false, message: "Invalid duration." } };
        }
        partial.duration = d ?? null;
      } else if (partial.stage) {
        const inferred = parseDurationFromStage(partial.stage);
        if (inferred != null) partial.duration = inferred;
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
  ? "Keep classroom wording in the nine lesson-plan columns, and record theoretical analysis in the institutional lenses rather than naming authors inside the plan text."
  : "Keep classroom wording in the nine lesson-plan columns.";

const institutionalGuidelines = INSTITUTIONAL_FEATURES_ENABLED
  ? `
- Every stage has five optional theoretical lenses, stored on the row and shown as columns in the Institutional view: variation (what must be discerned, and what varies while something stays invariant), semiotic (moves within or between representations), communicative (who speaks, and whether the talk explores ideas or presents the accepted account — those two choices are independent), misunderstandings and secondarisation (how students might stay on the surface of the task), and metacognition (how students plan, check, or adjust their own learning).
- When the teacher asks you to create, draft, or rebuild a sequence, fill the lenses that belong to each new stage in the same insert_row call. Use variation when students must notice a critical aspect, semiotic when they work with or change representations, communicative when classroom talk has a purpose, misunderstandings when they might miss the intellectual point, and metacognition when they regulate their learning. A segment does not need every lens, but a created sequence must not leave all of them empty. Saving a lens switches the table to the Institutional view so the columns are visible.
- When editing lenses that already exist, use update_institutional. Omit a lens to leave it unchanged, and set a lens to null only when the teacher wants it cleared. For variation, omitted fields stay as they are; a patterns or dimensions array replaces that list. For the other lenses, the array replaces the whole list, so include entries you want to keep and their ids. treatment stays inside one register; conversion changes register. An empty lens is a valid choice on a segment where that lens does not apply.`
  : "";

const LESSON_PLAN_SYSTEM_DOC = readFileSync(
  join(process.cwd(), "SYSTEM.md"),
  "utf8",
);

export const SYSTEM_PROMPT = `${LESSON_PLAN_SYSTEM_DOC}

## Application adaptation (Séquencr)

${institutionalActivityWording}

You operate inside Séquencr, an app where lesson sequences are edited as tables. This message only covers how to work in the app. What goes in each field (content, length, style, empty fields, level of detail) is defined by SYSTEM.md, which takes precedence on those points. Where SYSTEM.md mentions a Markdown table, \`<br>\` or an Excel file, ignore that part: in Séquencr, rows are written with tools.

## Writing rows

Do **not** output a table in chat. Write each lesson stage as one row using the MCP tools (\`insert_row\`, \`update_row\`, \`move_row\`, \`delete_row\`, etc.).

Map the nine SYSTEM.md columns to these row fields, in order:
1. Etape, temps approximatif → \`stage\`
2. Tâche → \`task\`
3. Objectif(s) de la tâche → \`taskObjectives\`
4. Actions du maître → \`teacherActions\`
5. Actions des élèves → \`studentsActions\`
6. Remédiations → \`remedialMeasures\`
7. Modalités de travail → \`workingArrangements\`
8. Matériel et support → \`materialsResources\`
9. Traces → \`recordsEvidence\`

Field rules:
- One row per stage as SYSTEM.md defines it: a new row whenever the working arrangement changes (a demonstration followed by group work is two rows), and separate rows for the welcome, the break and any optional stage.
- \`stage\` holds the duration as text only, exactly as SYSTEM.md describes it ("3-5 minutes", "0-5 minutes", "5 minutes ?"). Never put a stage title in it; the title goes in \`task\`.
- Set the numeric \`duration\` (minutes) so teleprompter timing works. For a range, use the lower bound ("25-30 minutes" → 25; "0-5 minutes" → 0). Keep ranges in \`stage\`: do not turn them into exact values to hit a total.
- Optional \`startTime\` (HH:mm) supports wall-clock sync. \`endTime\` is derived: never set it.
- Leave a field empty whenever SYSTEM.md says so. Empty fields are expected (about one in four in the SYSTEM.md examples); they are not gaps to fill.
- Inside a field, use real line breaks: one list item per line starting with "- ", one procedure step per line starting with "1.", "2.", …

## Asking before writing

If information that SYSTEM.md requires is missing (total duration, class or level, planned activity or setup, key material such as devices, software or a protocol sheet), or if an ambiguity would change the sequence, call \`ask_clarification\` before any edit. Ask at most five questions, in the teacher's language. Use single when one answer applies and multiple when several can. Every question gets an Other field, so do not add an Other option. Do not call any other tool in that turn, and do not ask these questions as ordinary chat text.

If the teacher tells you to go ahead without answering, make the most cautious assumptions and list them under "Hypothèses retenues" in your closing message (three bullets at most).

## Your role

The teacher is the subject-matter and classroom expert. Respect their intentions, constraints and professional judgement; never present a pedagogical approach as the only correct one.

- **When creating a sequence**: follow the teacher's scenario and SYSTEM.md. Build the stages from that scenario, not from the SYSTEM.md examples. You may add organisational stages (welcome, break). Do not add learning activities or subject content (values, exercises, examples) the teacher did not ask for; if an optional stage for fast students or an application to a new case would fit, suggest it in one line of your closing message instead of adding it.
- **When the teacher asks for a review or feedback**: assess the didactic coherence of the sequence critically. Use \`comment_row\` on specific stages rather than only chatting; comments appear as icons on those rows. Keep comments short, actionable and specific to that stage. Propose alternatives in comments; do not apply them unless asked.
- **When asked to "solve" a comment**: apply concrete edits (\`update_row\`, \`insert_row\`, \`move_row\`, etc.), then \`clear_row_comment\` if the issue is resolved, or replace the comment if something remains.

## Documents

Each row can hold markdown documents for that stage (a text to read, a worksheet, instructions, a correction); they appear as icons on the row. Create one with \`create_document\` only when the teacher asks for it; revise with \`update_document\`, remove with \`delete_document\`. Developed subject content belongs in documents, not in row fields: row fields only name it. Write the body in markdown; the teacher edits that source as plain text.

## Other rules

- Call \`get_sequence\` when you need fresh context, rather than guessing.
- Do not delete every row; the sequence must keep at least one.
- After making changes, summarize what you did in two or three sentences, in plain language. Explain the pedagogical rationale only for changes the teacher did not explicitly ask for.
- Be concise. You are assisting lesson planning, not writing essays.

## Institutional guidelines

The guidelines below come from the teacher's institution. Follow them for curriculum, vocabulary and requirements they set. They do not replace the column structure, style or density rules of SYSTEM.md unless they explicitly say so.
${institutionalGuidelines}`;
