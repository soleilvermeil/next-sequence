/**
 * Canonical activity-type (work modality) labels.
 * Add new options here; callers should go through parseActivityType.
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

/**
 * Legacy labels from earlier app versions / exports → current options.
 * Keys are lowercased for matching.
 */
const LEGACY_ACTIVITY_TYPE_ALIASES: Record<string, NamedActivityType> = {
  "student work": "Individual work",
  "whole-class interaction": "Whole-class discussion",
  // "Teacher presentation" is unchanged and matched as a current option.
};

/** Resolve a raw cell / API value to a canonical ActivityType (or ""). */
export function parseActivityType(value: unknown): ActivityType {
  if (value === null || value === undefined) return "";
  const s = String(value).trim();
  if (!s) return "";

  const normalized = s.toLowerCase();
  const current = ACTIVITY_TYPE_OPTIONS.find(
    (option) => option.toLowerCase() === normalized,
  );
  if (current) return current;

  return LEGACY_ACTIVITY_TYPE_ALIASES[normalized] ?? "";
}

export function isNamedActivityType(value: string): value is NamedActivityType {
  return (ACTIVITY_TYPE_OPTIONS as readonly string[]).includes(value);
}
