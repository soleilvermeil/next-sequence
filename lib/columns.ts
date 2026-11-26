import type { ColumnDef, FieldKey } from "./types";
import { ACTIVITY_TYPE_OPTIONS } from "./activity-types";
import { en, fr } from "@/lib/i18n/messages";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locale";

/**
 * Central column registry. Labels shown in UI/export are localized via i18n;
 * these English strings remain as fallbacks / defaults.
 */
export const COLUMN_REGISTRY: Record<FieldKey, ColumnDef> = {
  activityTitle: {
    key: "activityTitle",
    label: "Activity title",
    exportLabel: "Activity title",
    kind: "text",
    minWidth: 160,
    compact: true,
  },
  activity: {
    key: "activity",
    label: "Activity description",
    exportLabel: "Activity description",
    kind: "textarea",
    minWidth: 220,
    compact: true,
  },
  boardContent: {
    key: "boardContent",
    label: "Board content",
    exportLabel: "Board content",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  projectiveDialogue: {
    key: "projectiveDialogue",
    label: "Elements of projective dialogue",
    exportLabel: "Elements of projective dialogue",
    kind: "textarea",
    minWidth: 220,
    compact: true,
  },
  duration: {
    key: "duration",
    label: "Duration",
    exportLabel: "Duration",
    kind: "number",
    minWidth: 88,
    compact: true,
  },
  anticipatedDifficulties: {
    key: "anticipatedDifficulties",
    label: "Anticipated difficulties",
    exportLabel: "Anticipated difficulties",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  supportStrategies: {
    key: "supportStrategies",
    label: "Support strategies",
    exportLabel: "Support strategies",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  activityType: {
    key: "activityType",
    label: "Activity type",
    exportLabel: "Activity type",
    kind: "select",
    minWidth: 200,
    compact: true,
    options: ACTIVITY_TYPE_OPTIONS,
  },
  startTime: {
    key: "startTime",
    label: "Start time",
    exportLabel: "Start time",
    kind: "time",
    minWidth: 110,
    compact: true,
    editableWhenComputed: true,
  },
  endTime: {
    key: "endTime",
    label: "End time",
    exportLabel: "End time",
    kind: "computed",
    minWidth: 96,
    compact: true,
    computed: true,
  },
  variation: {
    key: "variation",
    label: "Variation",
    exportLabel: "Theory of variation",
    kind: "framework",
    minWidth: 148,
    compact: true,
  },
  semiotic: {
    key: "semiotic",
    label: "Registers",
    exportLabel: "Semiotic registers",
    kind: "framework",
    minWidth: 148,
    compact: true,
  },
  communicative: {
    key: "communicative",
    label: "Discourse",
    exportLabel: "Communicative approaches",
    kind: "framework",
    minWidth: 148,
    compact: true,
  },
  misunderstandings: {
    key: "misunderstandings",
    label: "Misunderstandings",
    exportLabel: "Misunderstandings and secondarisation",
    kind: "framework",
    minWidth: 168,
    compact: true,
  },
  metacognition: {
    key: "metacognition",
    label: "Metacognition",
    exportLabel: "Metacognition",
    kind: "framework",
    minWidth: 148,
    compact: true,
  },
};

export function getColumn(key: FieldKey): ColumnDef {
  return COLUMN_REGISTRY[key];
}

export function getColumns(keys: FieldKey[]): ColumnDef[] {
  return keys.map(getColumn);
}

/** Resolve export header → field key (any supported locale, case-insensitive). */
export function fieldKeyFromExportLabel(header: string): FieldKey | null {
  const normalized = header.trim().toLowerCase();
  if (!normalized) return null;

  const catalogs = { en, fr } as const;
  for (const locale of SUPPORTED_LOCALES) {
    const cols = catalogs[locale].columns;
    for (const key of Object.keys(COLUMN_REGISTRY) as FieldKey[]) {
      const entry = cols[key as keyof typeof cols];
      if (!entry) continue;
      if (entry.exportLabel.toLowerCase() === normalized) return key;
      if (entry.label.toLowerCase() === normalized) return key;
      if (
        "headerWithUnit" in entry &&
        typeof entry.headerWithUnit === "string" &&
        entry.headerWithUnit.toLowerCase() === normalized
      ) {
        return key;
      }
    }
  }

  for (const col of Object.values(COLUMN_REGISTRY)) {
    if (col.exportLabel.toLowerCase() === normalized) return col.key;
    if (col.label.toLowerCase() === normalized) return col.key;
  }

  // Headers from files exported before "Activity" was renamed.
  const legacy: Record<string, FieldKey> = {
    activity: "activity",
    activité: "activity",
    activite: "activity",
  };
  return legacy[normalized] ?? null;
}
