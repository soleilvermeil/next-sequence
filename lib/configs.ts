import type { ConfigId, FieldKey, TableConfig } from "./types";
import { LESSON_PLAN_FIELD_KEYS } from "./types";
import { getColumns } from "./columns";
import { INSTITUTIONAL_FEATURES_ENABLED } from "./features";

const INSTITUTIONAL_CONFIG_ID = "institutional";
/** Shown in place of the Institutional view while that feature is off. */
const INSTITUTIONAL_FALLBACK_CONFIG_ID: ConfigId = "detailed";

const LESSON_PLAN_COLUMNS: FieldKey[] = [...LESSON_PLAN_FIELD_KEYS];

/**
 * Table configurations. Add new configs here without changing row storage.
 *
 * Visible columns follow SYSTEM.md. Legacy timing / activity-type fields remain
 * on the row for teleprompter and import (see AGENTS.md) but are not shown here.
 */
export const TABLE_CONFIGS: Record<ConfigId, TableConfig> = {
  minimalistic: {
    id: "minimalistic",
    label: "Minimalistic",
    description: "Stage, task, and objectives.",
    columns: ["stage", "task", "taskObjectives"],
    hasTiming: false,
  },
  simple: {
    id: "simple",
    label: "Simple",
    description: "Core plan with teacher/student actions and remedial measures.",
    columns: [
      "stage",
      "task",
      "taskObjectives",
      "teacherActions",
      "studentsActions",
      "remedialMeasures",
    ],
    hasTiming: false,
  },
  detailed: {
    id: "detailed",
    label: "Detailed",
    description: "Full nine-column lesson plan.",
    columns: LESSON_PLAN_COLUMNS,
    hasTiming: false,
  },
  institutional: {
    id: "institutional",
    label: "Institutional",
    description:
      "Full lesson plan, plus five optional theoretical lenses on each segment.",
    columns: [
      ...LESSON_PLAN_COLUMNS,
      "variation",
      "semiotic",
      "communicative",
      "misunderstandings",
      "metacognition",
    ],
    hasTiming: false,
  },
};

export const DEFAULT_CONFIG_ID: ConfigId = "detailed";

export function getConfig(id: ConfigId): TableConfig {
  return TABLE_CONFIGS[id] ?? TABLE_CONFIGS[DEFAULT_CONFIG_ID];
}

/** Config id the teacher actually sees. Institutional falls back while the feature is off. */
export function visibleConfigId(id: ConfigId): ConfigId {
  if (!INSTITUTIONAL_FEATURES_ENABLED && id === INSTITUTIONAL_CONFIG_ID) {
    return INSTITUTIONAL_FALLBACK_CONFIG_ID;
  }
  return id;
}

export function listConfigs(): TableConfig[] {
  const configs = Object.values(TABLE_CONFIGS);
  if (INSTITUTIONAL_FEATURES_ENABLED) return configs;
  return configs.filter((config) => config.id !== INSTITUTIONAL_CONFIG_ID);
}

export function configHasField(id: ConfigId, key: FieldKey): boolean {
  return getConfig(id).columns.includes(key);
}

export function getConfigColumnDefs(id: ConfigId) {
  return getColumns(getConfig(id).columns);
}

/**
 * Pick the table view that best matches imported column keys:
 * the smallest config that includes every provided field, or the
 * closest overlap if none fully covers them.
 */
export function inferConfigFromColumns(keys: FieldKey[]): ConfigId {
  const provided = [...new Set(keys)];
  if (provided.length === 0) return DEFAULT_CONFIG_ID;

  const configs = listConfigs();

  const covering = configs.filter((config) =>
    provided.every((key) => config.columns.includes(key)),
  );
  if (covering.length > 0) {
    return covering.reduce((best, config) =>
      config.columns.length < best.columns.length ? config : best,
    ).id;
  }

  let best = configs[0] ?? TABLE_CONFIGS[DEFAULT_CONFIG_ID];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const config of configs) {
    const overlap = provided.filter((key) => config.columns.includes(key)).length;
    const extra = config.columns.filter((key) => !provided.includes(key)).length;
    const score = overlap * 100 - extra;
    if (score > bestScore) {
      bestScore = score;
      best = config;
    }
  }
  return best.id;
}
