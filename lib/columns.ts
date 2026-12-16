import type { ColumnDef, FieldKey } from "./types";
import { ACTIVITY_TYPE_OPTIONS } from "./activity-types";
import { en, fr } from "@/lib/i18n/messages";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locale";

/**
 * Central column registry. Labels shown in UI/export are localized via i18n;
 * these English strings remain as fallbacks / defaults.
 */
export const COLUMN_REGISTRY: Record<FieldKey, ColumnDef> = {
  stage: {
    key: "stage",
    label: "Stage, approximate duration",
    exportLabel: "Stage, approximate duration",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  task: {
    key: "task",
    label: "Task",
    exportLabel: "Task",
    kind: "textarea",
    minWidth: 160,
    compact: true,
  },
  taskObjectives: {
    key: "taskObjectives",
    label: "Task objective(s)",
    exportLabel: "Task objective(s)",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  teacherActions: {
    key: "teacherActions",
    label: "Teacher's actions",
    exportLabel: "Teacher's actions",
    kind: "textarea",
    minWidth: 200,
    compact: true,
  },
  studentsActions: {
    key: "studentsActions",
    label: "Students' actions",
    exportLabel: "Students' actions",
    kind: "textarea",
    minWidth: 200,
    compact: true,
  },
  remedialMeasures: {
    key: "remedialMeasures",
    label: "Remedial measures",
    exportLabel: "Remedial measures",
    kind: "textarea",
    minWidth: 180,
    compact: true,
  },
  workingArrangements: {
    key: "workingArrangements",
    label: "Working arrangements",
    exportLabel: "Working arrangements",
    kind: "textarea",
    minWidth: 160,
    compact: true,
  },
  materialsResources: {
    key: "materialsResources",
    label: "Materials and resources",
    exportLabel: "Materials and resources",
    kind: "textarea",
    minWidth: 160,
    compact: true,
  },
  recordsEvidence: {
    key: "recordsEvidence",
    label: "Records / Evidence",
    exportLabel: "Records / Evidence",
    kind: "textarea",
    minWidth: 160,
    compact: true,
  },
  // Legacy — kept registered for import matching and unused feature surfaces.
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

  // Aliases (current + legacy headers from older exports).
  const aliases: Record<string, FieldKey> = {
    // Current EN/FR variants
    "stage, approximate duration": "stage",
    "étape, temps approximatif": "stage",
    "etape, temps approximatif": "stage",
    stage: "stage",
    étape: "stage",
    etape: "stage",
    task: "task",
    tâche: "task",
    tache: "task",
    "task objective(s)": "taskObjectives",
    "task objectives": "taskObjectives",
    "objectif(s) de la tâche": "taskObjectives",
    "objectifs de la tâche": "taskObjectives",
    "objectif(s) de la tache": "taskObjectives",
    "teacher's actions": "teacherActions",
    "teachers actions": "teacherActions",
    "teacher actions": "teacherActions",
    "actions du maître": "teacherActions",
    "actions du maitre": "teacherActions",
    "actions de l'enseignant": "teacherActions",
    "students' actions": "studentsActions",
    "students actions": "studentsActions",
    "student actions": "studentsActions",
    "actions des élèves": "studentsActions",
    "actions des eleves": "studentsActions",
    "remedial measures": "remedialMeasures",
    remédiations: "remedialMeasures",
    remediations: "remedialMeasures",
    "working arrangements": "workingArrangements",
    "modalités de travail": "workingArrangements",
    "modalites de travail": "workingArrangements",
    "materials and resources": "materialsResources",
    "matériel et support": "materialsResources",
    "materiel et support": "materialsResources",
    "records / evidence": "recordsEvidence",
    "records/evidence": "recordsEvidence",
    records: "recordsEvidence",
    evidence: "recordsEvidence",
    traces: "recordsEvidence",
    // Legacy
    activity: "activity",
    activité: "activity",
    activite: "activity",
    "activity title": "activityTitle",
    "titre de l'activité": "activityTitle",
    "titre de l'activite": "activityTitle",
    "activity description": "activity",
    "description de l'activité": "activity",
    "description de l'activite": "activity",
    "board content": "boardContent",
    "contenu au tableau": "boardContent",
    "elements of projective dialogue": "projectiveDialogue",
    "éléments du dialogue projectif": "projectiveDialogue",
    "elements du dialogue projectif": "projectiveDialogue",
    duration: "duration",
    durée: "duration",
    duree: "duration",
    "anticipated difficulties": "anticipatedDifficulties",
    "difficultés anticipées": "anticipatedDifficulties",
    "difficultes anticipees": "anticipatedDifficulties",
    "support strategies": "supportStrategies",
    "stratégies d'accompagnement": "supportStrategies",
    "strategies d'accompagnement": "supportStrategies",
    "activity type": "activityType",
    modality: "activityType",
    modalité: "activityType",
    modalite: "activityType",
    "start time": "startTime",
    "heure de début": "startTime",
    "heure de debut": "startTime",
    "end time": "endTime",
    "heure de fin": "endTime",
  };
  return aliases[normalized] ?? null;
}
