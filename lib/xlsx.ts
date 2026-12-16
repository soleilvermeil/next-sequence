import * as XLSX from "xlsx";
import type { ActivityRow, FieldKey, SequenceState } from "./types";
import { LESSON_PLAN_FIELD_KEYS } from "./types";
import { parseActivityType } from "./activity-types";
import { COLUMN_REGISTRY, fieldKeyFromExportLabel } from "./columns";
import { getConfig, inferConfigFromColumns, visibleConfigId } from "./configs";
import { INSTITUTIONAL_FEATURES_ENABLED } from "./features";
import { isFrameworkKey, isInstitutionalEmpty } from "./institutional";
import {
  createRow,
  getRowFieldValue,
  hydrateLessonPlanFieldsFromLegacy,
  recomputeTimes,
} from "./sequence";
import {
  appendInstitutionalSheets,
  readInstitutionalSheets,
} from "./institutional-xlsx";
import { appendDocumentsSheet, readDocumentsByRow } from "./documents";
import { addMinutesToTime, formatMinutesAsTime, parseTimeToMinutes } from "./time";
import {
  activityTypeLabel,
  getActiveLocale,
  localizeColumn,
  tFor,
  type AppLocale,
} from "@/lib/i18n";
import type { NamedActivityType } from "./activity-types";

function cellToString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function parseDuration(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const n = Number(String(value).replace(/,/g, ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function parseImportedTime(value: unknown): string | null {
  const s = cellToString(value);
  if (!s) return null;
  const mins = parseTimeToMinutes(s);
  return mins !== null ? formatMinutesAsTime(mins) : s;
}

function timesEqual(a: string | null, b: string | null): boolean {
  if (!a || !b) return false;
  const am = parseTimeToMinutes(a);
  const bm = parseTimeToMinutes(b);
  if (am !== null && bm !== null) return am === bm;
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Starts that match the previous end are chained (use time from previous activity). */
function markChainedStartTimes(rows: ActivityRow[]): ActivityRow[] {
  let previousEnd: string | null = null;
  return rows.map((row) => {
    const chained =
      Boolean(row.startTime) &&
      Boolean(previousEnd) &&
      timesEqual(row.startTime, previousEnd);
    const next = chained ? { ...row, startTimeManual: false } : row;
    previousEnd =
      row.endTime || addMinutesToTime(row.startTime, row.duration) || previousEnd;
    return next;
  });
}

function applyImportValue(row: ActivityRow, key: FieldKey, raw: unknown): ActivityRow {
  switch (key) {
    case "stage":
      return { ...row, stage: cellToString(raw) };
    case "task":
      return { ...row, task: cellToString(raw) };
    case "taskObjectives":
      return { ...row, taskObjectives: cellToString(raw) };
    case "teacherActions":
      return { ...row, teacherActions: cellToString(raw) };
    case "studentsActions":
      return { ...row, studentsActions: cellToString(raw) };
    case "remedialMeasures":
      return { ...row, remedialMeasures: cellToString(raw) };
    case "workingArrangements":
      return { ...row, workingArrangements: cellToString(raw) };
    case "materialsResources":
      return { ...row, materialsResources: cellToString(raw) };
    case "recordsEvidence":
      return { ...row, recordsEvidence: cellToString(raw) };
    case "activityTitle":
      return { ...row, activityTitle: cellToString(raw) };
    case "activity":
      return { ...row, activity: cellToString(raw) };
    case "boardContent":
      return { ...row, boardContent: cellToString(raw) };
    case "projectiveDialogue":
      return { ...row, projectiveDialogue: cellToString(raw) };
    case "duration":
      return { ...row, duration: parseDuration(raw) };
    case "anticipatedDifficulties":
      return { ...row, anticipatedDifficulties: cellToString(raw) };
    case "supportStrategies":
      return { ...row, supportStrategies: cellToString(raw) };
    case "activityType":
      return { ...row, activityType: parseActivityType(raw) };
    case "startTime": {
      const startTime = parseImportedTime(raw);
      return { ...row, startTime, startTimeManual: Boolean(startTime) };
    }
    case "endTime":
      // Stored only to detect chained starts; recomputed after import.
      return { ...row, endTime: parseImportedTime(raw) };
    case "variation":
    case "semiotic":
    case "communicative":
    case "misunderstandings":
    case "metacognition":
      return row;
    default:
      return row;
  }
}

function exportCellValue(
  key: FieldKey,
  value: string | number | null,
  locale: AppLocale,
): string | number {
  if (value === null || value === undefined) return "";
  if (key === "activityType" && typeof value === "string") {
    return activityTypeLabel(value as NamedActivityType | "", locale);
  }
  return value as string | number;
}

export function exportSequenceToXlsx(
  state: SequenceState,
  locale: AppLocale = getActiveLocale(),
): void {
  const config = getConfig(visibleConfigId(state.configId));
  const columns = config.columns
    .filter((key) => !isFrameworkKey(key))
    .map((key) => localizeColumn(key, locale));
  const headers = columns.map((c) => c.exportLabel);
  const t = tFor(locale);

  const data = state.rows.map((row) => {
    const record: Record<string, string | number> = {};
    for (const col of columns) {
      const v = getRowFieldValue(row, col.key);
      record[col.exportLabel] = exportCellValue(col.key, v, locale);
    }
    return record;
  });

  const sheet = XLSX.utils.json_to_sheet(data, { header: headers });
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, t("pdf.sheetName"));
  appendDocumentsSheet(book, state.rows);
  if (INSTITUTIONAL_FEATURES_ENABLED) {
    appendInstitutionalSheets(book, state.rows);
  }

  const safeTitle =
    state.title.replace(/[^\w\s-]/g, "").trim() ||
    t("common.untitledLesson").replace(/[^\w\s-]/g, "").trim() ||
    "lesson-sequence";
  XLSX.writeFile(book, `${safeTitle}.xlsx`);
}

/** Lesson title from an uploaded workbook name (strip path + extension). */
export function titleFromImportFilename(
  filename: string,
  locale: AppLocale = getActiveLocale(),
): string {
  const base = filename.split(/[/\\]/).pop() ?? filename;
  const withoutExt = base.replace(/\.(xlsx|xls)$/i, "").trim();
  return withoutExt || tFor(locale)("common.untitledLesson");
}

export function importSequenceFromXlsx(
  buffer: ArrayBuffer,
  current: SequenceState,
  filename?: string,
  locale: AppLocale = getActiveLocale(),
): { state: SequenceState; warnings: string[] } {
  const t = tFor(locale);
  const book = XLSX.read(buffer, { type: "array" });
  const sheetName = book.SheetNames[0];
  if (!sheetName) {
    throw new Error(t("import.noSheets"));
  }
  const sheet = book.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  if (rows.length === 0) {
    throw new Error(t("import.emptySheet"));
  }

  const headers = Object.keys(rows[0] ?? {});
  const mapped: { header: string; key: FieldKey }[] = [];
  const unknown: string[] = [];

  for (const header of headers) {
    const key = fieldKeyFromExportLabel(header);
    if (key) mapped.push({ header, key });
    else if (header.trim()) unknown.push(header);
  }

  if (mapped.length === 0) {
    throw new Error(
      t("import.noColumns", {
        examples: Object.values(COLUMN_REGISTRY)
          .filter((c) => !isFrameworkKey(c.key))
          .map((c) => localizeColumn(c.key, locale).exportLabel)
          .join(", "),
      }),
    );
  }

  const warnings: string[] = [];
  if (unknown.length) {
    warnings.push(t("import.ignoredColumns", { columns: unknown.join(", ") }));
  }

  const documents = readDocumentsByRow(book, rows.length);
  const institutional = readInstitutionalSheets(book, rows.length);
  if (institutional.orphanSegments.length > 0) {
    warnings.push(
      t("import.institutionalOrphans", {
        segments: institutional.orphanSegments.join(", "),
      }),
    );
  }
  if (documents.orphanSegments.length > 0) {
    warnings.push(
      t("import.documentOrphans", {
        segments: documents.orphanSegments.join(", "),
      }),
    );
  }

  const importedRows = recomputeTimes(
    markChainedStartTimes(
      rows.map((raw, index) => {
        let row = createRow({ documents: documents.byRow[index] });
        for (const { header, key } of mapped) {
          row = applyImportValue(row, key, raw[header]);
        }
        const typeLabel = row.activityType
          ? activityTypeLabel(row.activityType as NamedActivityType, locale)
          : "";
        row = hydrateLessonPlanFieldsFromLegacy(row, {
          activityTypeLabel: typeLabel,
        });
        row = {
          ...row,
          institutional: institutional.analyses[index],
        };
        return row;
      }),
    ),
  );

  const importedKeys = expandImportedKeysForConfig(mapped.map((m) => m.key));
  const hasInstitutionalContent = institutional.analyses.some(
    (analysis) => analysis && !isInstitutionalEmpty(analysis),
  );

  return {
    state: {
      ...current,
      title: filename ? titleFromImportFilename(filename, locale) : current.title,
      configId:
        INSTITUTIONAL_FEATURES_ENABLED && hasInstitutionalContent
          ? "institutional"
          : inferConfigFromColumns(importedKeys),
      rows: importedRows.length > 0 ? importedRows : [createRow()],
    },
    warnings,
  };
}

/** Map legacy headers onto current plan keys so config inference still works. */
function expandImportedKeysForConfig(keys: FieldKey[]): FieldKey[] {
  const out = new Set<FieldKey>();
  for (const key of keys) {
    out.add(key);
    switch (key) {
      case "activityTitle":
      case "duration":
        out.add("stage");
        break;
      case "activity":
        out.add("task");
        break;
      case "projectiveDialogue":
        out.add("teacherActions");
        break;
      case "anticipatedDifficulties":
      case "supportStrategies":
        out.add("remedialMeasures");
        break;
      case "activityType":
        out.add("workingArrangements");
        break;
      case "boardContent":
        out.add("materialsResources");
        break;
      default:
        break;
    }
  }
  // Prefer keys that exist on current configs when the file was fully legacy.
  const planKeys = [...out].filter((key) =>
    (LESSON_PLAN_FIELD_KEYS as readonly FieldKey[]).includes(key),
  );
  return planKeys.length > 0 ? planKeys : [...out];
}
