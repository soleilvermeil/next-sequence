import { en, fr, type MessageCatalog } from "@/lib/i18n/messages";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locale";

/**
 * Canonical activity-type (work modality) values — always English in storage.
 * UI / export labels come from i18n catalogs.
 */
export const ACTIVITY_TYPE_OPTIONS = [
  "Teacher presentation",
  "Teacher questioning",
  "Whole-class discussion",
  "Individual work",
  "Collaborative group work",
  "Student presentation",
] as const;

export type NamedActivityType = (typeof ACTIVITY_TYPE_OPTIONS)[number];
export type ActivityType = NamedActivityType | "";

/** Message-catalog keys for each canonical activity type. */
export const ACTIVITY_TYPE_I18N_KEYS: Record<
  NamedActivityType,
  keyof MessageCatalog["activityTypes"]
> = {
  "Teacher presentation": "teacherPresentation",
  "Teacher questioning": "teacherQuestioning",
  "Whole-class discussion": "wholeClassDiscussion",
  "Individual work": "individualWork",
  "Collaborative group work": "collaborativeGroupWork",
  "Student presentation": "studentPresentation",
};

const CATALOGS = { en, fr } as const;

/**
 * Lowercased label (any supported locale + legacy English) → canonical type.
 */
function buildActivityTypeAliases(): Record<string, NamedActivityType> {
  const aliases: Record<string, NamedActivityType> = {
    // Pre-modality-rename English labels
    "student work": "Individual work",
    "whole-class interaction": "Whole-class discussion",
  };

  for (const type of ACTIVITY_TYPE_OPTIONS) {
    aliases[type.toLowerCase()] = type;
    const msgKey = ACTIVITY_TYPE_I18N_KEYS[type];
    for (const locale of SUPPORTED_LOCALES) {
      const label = CATALOGS[locale].activityTypes[msgKey];
      aliases[label.toLowerCase()] = type;
    }
  }
  return aliases;
}

const ACTIVITY_TYPE_ALIASES = buildActivityTypeAliases();

/** Resolve a raw cell / API / localized label to a canonical ActivityType. */
export function parseActivityType(value: unknown): ActivityType {
  if (value === null || value === undefined) return "";
  const s = String(value).trim();
  if (!s) return "";
  return ACTIVITY_TYPE_ALIASES[s.toLowerCase()] ?? "";
}

export function isNamedActivityType(value: string): value is NamedActivityType {
  return (ACTIVITY_TYPE_OPTIONS as readonly string[]).includes(value);
}
