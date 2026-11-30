/** Canonical field keys — rows store the full bag; configs only select visible columns. */
export type FieldKey =
  | "activityTitle"
  | "activity"
  | "boardContent"
  | "projectiveDialogue"
  | "duration"
  | "anticipatedDifficulties"
  | "supportStrategies"
  | "activityType"
  | "startTime"
  | "endTime"
  | "variation"
  | "semiotic"
  | "communicative"
  | "misunderstandings"
  | "metacognition";

export type { ActivityType, NamedActivityType } from "./activity-types";
export { ACTIVITY_TYPE_OPTIONS, parseActivityType } from "./activity-types";

import type { ActivityType } from "./activity-types";
import type { ClarificationForm, ClarificationResponse } from "./clarification";
import type { InstitutionalAnalysis } from "./institutional";

export type CellValue = string | number | null;

/** Markdown file attached to one activity. The editor shows the source as plain text. */
export interface RowDocument {
  id: string;
  title: string;
  /** Markdown source. */
  content: string;
}

/** Full activity row — always holds every known field for config switching & future cols. */
export interface ActivityRow {
  id: string;
  /** Short name of the segment. */
  activityTitle: string;
  /** What happens during the activity. */
  activity: string;
  /** What the teacher writes on the board. */
  boardContent: string;
  /** Anticipated elements of the projective dialogue. */
  projectiveDialogue: string;
  duration: number | null;
  anticipatedDifficulties: string;
  supportStrategies: string;
  activityType: ActivityType;
  /** HH:mm — manual override when set; otherwise derived from previous row. */
  startTime: string | null;
  /** HH:mm — always derived from startTime + duration when both available. */
  endTime: string | null;
  /** When true, startTime is user-set and not recomputed from previous row. */
  startTimeManual: boolean;
  /** AI-authored note on this row; null/empty when none. */
  aiComment: string | null;
  /** Extensible bag for future configuration fields without schema churn. */
  extras: Record<string, CellValue>;
  /**
   * Optional theoretical analysis. Missing on legacy rows; normalize before use.
   * Empty modules are valid.
   */
  institutional?: InstitutionalAnalysis;
  /**
   * Markdown documents on this activity. Missing on legacy rows; normalize before use.
   */
  documents?: RowDocument[];
}

/** Client-visible chat turns (tool loops stay on the server). */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Present when the assistant is asking for missing context. */
  form?: ClarificationForm;
  /** Set once the teacher answers the form or replies in their own words. */
  formResponse?: ClarificationResponse;
}

export type ColumnKind =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "time"
  | "computed"
  | "framework";

export interface ColumnDef {
  key: FieldKey;
  label: string;
  /** Header used for xlsx import/export matching. */
  exportLabel: string;
  kind: ColumnKind;
  /** Min width in px for table layout. */
  minWidth: number;
  /** Prefer compact single-line display when possible. */
  compact?: boolean;
  options?: readonly string[];
  /** Column values are derived and not stored as primary edits. */
  computed?: boolean;
  /** Editable even when computed (e.g. start time override). */
  editableWhenComputed?: boolean;
}

export type ConfigId = string;

export interface TableConfig {
  id: ConfigId;
  label: string;
  description: string;
  columns: FieldKey[];
  /** Whether play mode can sync to wall-clock schedule. */
  hasTiming: boolean;
}

export interface SequenceState {
  title: string;
  configId: ConfigId;
  rows: ActivityRow[];
}

export interface ConfigSwitchImpact {
  fromId: ConfigId;
  toId: ConfigId;
  droppedColumns: FieldKey[];
  droppedWithData: { key: FieldKey; label: string; nonEmptyCount: number }[];
}

export type PlayModeOption = "sync" | "now";

export interface PlayState {
  active: boolean;
  mode: PlayModeOption;
  /** Index on the user's custom timeline (equals official while synced). */
  currentIndex: number;
  /**
   * Origin of the user's custom timeline.
   * Shifts on pause-resume and manual next/previous; reset on sync.
   */
  timelineOriginMs: number;
  /**
   * Origin of the official schedule — fixed for the whole play session.
   * Sync mode: first activity wall-clock start (or now if unset).
   * Now mode: moment play began.
   */
  baseOriginMs: number;
  /**
   * True after pause or next/previous — UI splits into official | custom.
   * Cleared by "Sync to schedule".
   */
  offTimeline: boolean;
}
