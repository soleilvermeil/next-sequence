/**
 * Optional theoretical analysis attached to each lesson segment.
 * Modules are independent: a segment may use several entries in one lens and none in another.
 * Empty modules are valid and are not treated as missing pedagogy.
 */

export const FRAMEWORK_KEYS = [
  "variation",
  "semiotic",
  "communicative",
  "misunderstandings",
  "metacognition",
] as const;

export type FrameworkKey = (typeof FRAMEWORK_KEYS)[number];

export function isFrameworkKey(key: string): key is FrameworkKey {
  return (FRAMEWORK_KEYS as readonly string[]).includes(key);
}

export const VARIATION_PATTERNS = [
  "contrast",
  "generalisation",
  "separation",
  "fusion",
  "other",
] as const;
export type VariationPattern = (typeof VARIATION_PATTERNS)[number];

export const REGISTERS = [
  "naturalLanguage",
  "symbolic",
  "graphical",
  "diagrammatic",
  "tabular",
  "geometric",
  "physical",
  "other",
] as const;
export type SemioticRegister = (typeof REGISTERS)[number];

export const TRANSFORMATION_TYPES = ["treatment", "conversion", "none"] as const;
export type TransformationType = (typeof TRANSFORMATION_TYPES)[number];

export const INTERACTION_PATTERNS = ["interactive", "nonInteractive"] as const;
export type InteractionPattern = (typeof INTERACTION_PATTERNS)[number];

export const COMMUNICATIVE_APPROACHES = ["dialogic", "authoritative"] as const;
export type CommunicativeApproach = (typeof COMMUNICATIVE_APPROACHES)[number];

export const SPEAKERS = [
  "teacher",
  "individualStudents",
  "smallGroups",
  "wholeClass",
  "teacherAndStudents",
] as const;
export type PrimarySpeaker = (typeof SPEAKERS)[number];

export const INTENTIONS = [
  "elicit",
  "explore",
  "challenge",
  "guide",
  "consolidate",
  "check",
  "other",
] as const;
export type TeacherIntention = (typeof INTENTIONS)[number];

export const DISCOURSE_MOVES = [
  "questioning",
  "rephrasing",
  "challenging",
  "evaluating",
  "explaining",
  "summarising",
  "other",
] as const;
export type DiscourseMove = (typeof DISCOURSE_MOVES)[number];

export const MISUNDERSTANDING_TYPES = [
  "task",
  "conceptual",
  "procedural",
  "instructions",
  "everydayScientific",
  "other",
] as const;
export type MisunderstandingType = (typeof MISUNDERSTANDING_TYPES)[number];

export const INTELLECTUAL_ACTIVITIES = [
  "observe",
  "describe",
  "compare",
  "explain",
  "interpret",
  "conceptualise",
  "generalise",
  "argue",
  "other",
] as const;
export type IntellectualActivity = (typeof INTELLECTUAL_ACTIVITIES)[number];

export const METACOGNITIVE_PHASES = [
  "planning",
  "monitoring",
  "evaluation",
  "regulation",
] as const;
export type MetacognitivePhase = (typeof METACOGNITIVE_PHASES)[number];

export const REFLECTION_FOCI = [
  "understanding",
  "reasoning",
  "strategy",
  "errors",
  "progress",
  "other",
] as const;
export type ReflectionFocus = (typeof REFLECTION_FOCI)[number];

export const STUDENT_ACTIONS = [
  "anticipate",
  "explainReasoning",
  "checkUnderstanding",
  "identifyError",
  "compareStrategies",
  "adjust",
  "selfAssess",
  "other",
] as const;
export type StudentAction = (typeof STUDENT_ACTIONS)[number];

export interface VariationPatternEntry {
  id: string;
  pattern: VariationPattern | "";
}

export interface VariationDimension {
  id: string;
  whatVaries: string;
  invariant: string;
  relevance: string;
}

export interface TheoryOfVariation {
  learningObject: string;
  criticalAspect: string;
  patterns: VariationPatternEntry[];
  dimensions: VariationDimension[];
  expectedDiscernment: string;
}

export interface SemioticTransformation {
  id: string;
  sourceRegister: SemioticRegister | "";
  targetRegister: SemioticRegister | "";
  transformationType: TransformationType | "";
  description: string;
  potentialDifficulties: string;
  expectedOutcome: string;
}

export interface DiscourseMoveEntry {
  id: string;
  move: DiscourseMove | "";
  note: string;
}

export interface CommunicativeEpisode {
  id: string;
  interactionPattern: InteractionPattern | "";
  communicativeApproach: CommunicativeApproach | "";
  primarySpeakers: PrimarySpeaker | "";
  teacherIntention: TeacherIntention | "";
  discourseMoves: DiscourseMoveEntry[];
  expectedStudentContribution: string;
}

export interface AnticipatedMisunderstanding {
  id: string;
  description: string;
  type: MisunderstandingType | "";
  expectedIntellectualActivity: IntellectualActivity | "";
  primaryToSecondary: string;
  scaffoldingStrategy: string;
  evidence: string;
}

export interface MetacognitiveEpisode {
  id: string;
  phase: MetacognitivePhase | "";
  prompt: string;
  reflectionFocus: ReflectionFocus | "";
  expectedStudentAction: StudentAction | "";
  evidence: string;
}

export interface InstitutionalAnalysis {
  variation: TheoryOfVariation;
  semiotic: SemioticTransformation[];
  communicative: CommunicativeEpisode[];
  misunderstandings: AnticipatedMisunderstanding[];
  metacognition: MetacognitiveEpisode[];
}

export function newId(): string {
  return crypto.randomUUID();
}

export function blankPattern(): VariationPatternEntry {
  return { id: newId(), pattern: "" };
}

export function blankDimension(): VariationDimension {
  return { id: newId(), whatVaries: "", invariant: "", relevance: "" };
}

export function blankTransformation(): SemioticTransformation {
  return {
    id: newId(),
    sourceRegister: "",
    targetRegister: "",
    transformationType: "",
    description: "",
    potentialDifficulties: "",
    expectedOutcome: "",
  };
}

export function blankMove(): DiscourseMoveEntry {
  return { id: newId(), move: "", note: "" };
}

export function blankEpisode(): CommunicativeEpisode {
  return {
    id: newId(),
    interactionPattern: "",
    communicativeApproach: "",
    primarySpeakers: "",
    teacherIntention: "",
    discourseMoves: [],
    expectedStudentContribution: "",
  };
}

export function blankMisunderstanding(): AnticipatedMisunderstanding {
  return {
    id: newId(),
    description: "",
    type: "",
    expectedIntellectualActivity: "",
    primaryToSecondary: "",
    scaffoldingStrategy: "",
    evidence: "",
  };
}

export function blankMetacognition(): MetacognitiveEpisode {
  return {
    id: newId(),
    phase: "",
    prompt: "",
    reflectionFocus: "",
    expectedStudentAction: "",
    evidence: "",
  };
}

export function emptyVariation(): TheoryOfVariation {
  return {
    learningObject: "",
    criticalAspect: "",
    patterns: [],
    dimensions: [],
    expectedDiscernment: "",
  };
}

export function emptyInstitutional(): InstitutionalAnalysis {
  return {
    variation: emptyVariation(),
    semiotic: [],
    communicative: [],
    misunderstandings: [],
    metacognition: [],
  };
}

export function mapById<T extends { id: string }>(
  items: T[],
  id: string,
  updater: (item: T) => T,
): T[] {
  return items.map((item) => (item.id === id ? updater(item) : item));
}

export function removeById<T extends { id: string }>(items: T[], id: string): T[] {
  return items.filter((item) => item.id !== id);
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Keep in-progress spaces. Emptiness checks trim separately. */
function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function asId(value: unknown): string {
  if (typeof value === "string" && value.trim()) return value;
  return newId();
}

function enumValue<T extends string>(value: unknown, allowed: readonly T[]): T | "" {
  const raw = text(value).trim().toLowerCase();
  if (!raw) return "";
  const found = allowed.find((item) => item.toLowerCase() === raw);
  return found ?? "";
}

function normalizeVariation(input: unknown): TheoryOfVariation {
  const record = asRecord(input);
  return {
    learningObject: text(record.learningObject),
    criticalAspect: text(record.criticalAspect),
    patterns: asArray(record.patterns).map((item) => {
      const entry = asRecord(item);
      return {
        id: asId(entry.id),
        pattern: enumValue(entry.pattern, VARIATION_PATTERNS),
      };
    }),
    dimensions: asArray(record.dimensions).map((item) => {
      const entry = asRecord(item);
      return {
        id: asId(entry.id),
        whatVaries: text(entry.whatVaries),
        invariant: text(entry.invariant),
        relevance: text(entry.relevance),
      };
    }),
    expectedDiscernment: text(record.expectedDiscernment),
  };
}

function normalizeTransformation(input: unknown): SemioticTransformation {
  const entry = asRecord(input);
  return {
    id: asId(entry.id),
    sourceRegister: enumValue(entry.sourceRegister, REGISTERS),
    targetRegister: enumValue(entry.targetRegister, REGISTERS),
    transformationType: enumValue(entry.transformationType, TRANSFORMATION_TYPES),
    description: text(entry.description),
    potentialDifficulties: text(entry.potentialDifficulties),
    expectedOutcome: text(entry.expectedOutcome),
  };
}

function normalizeMove(input: unknown): DiscourseMoveEntry {
  const entry = asRecord(input);
  return {
    id: asId(entry.id),
    move: enumValue(entry.move, DISCOURSE_MOVES),
    note: text(entry.note),
  };
}

function normalizeEpisode(input: unknown): CommunicativeEpisode {
  const entry = asRecord(input);
  return {
    id: asId(entry.id),
    interactionPattern: enumValue(entry.interactionPattern, INTERACTION_PATTERNS),
    communicativeApproach: enumValue(entry.communicativeApproach, COMMUNICATIVE_APPROACHES),
    primarySpeakers: enumValue(entry.primarySpeakers, SPEAKERS),
    teacherIntention: enumValue(entry.teacherIntention, INTENTIONS),
    discourseMoves: asArray(entry.discourseMoves).map(normalizeMove),
    expectedStudentContribution: text(entry.expectedStudentContribution),
  };
}

function normalizeMisunderstanding(input: unknown): AnticipatedMisunderstanding {
  const entry = asRecord(input);
  return {
    id: asId(entry.id),
    description: text(entry.description),
    type: enumValue(entry.type, MISUNDERSTANDING_TYPES),
    expectedIntellectualActivity: enumValue(
      entry.expectedIntellectualActivity,
      INTELLECTUAL_ACTIVITIES,
    ),
    primaryToSecondary: text(entry.primaryToSecondary),
    scaffoldingStrategy: text(entry.scaffoldingStrategy),
    evidence: text(entry.evidence),
  };
}

function normalizeMetacognition(input: unknown): MetacognitiveEpisode {
  const entry = asRecord(input);
  return {
    id: asId(entry.id),
    phase: enumValue(entry.phase, METACOGNITIVE_PHASES),
    prompt: text(entry.prompt),
    reflectionFocus: enumValue(entry.reflectionFocus, REFLECTION_FOCI),
    expectedStudentAction: enumValue(entry.expectedStudentAction, STUDENT_ACTIONS),
    evidence: text(entry.evidence),
  };
}

/** Fill gaps and drop unknown codes. Preserves entry ids so editors keep focus. */
export function normalizeInstitutional(input: unknown): InstitutionalAnalysis {
  const record = asRecord(input);
  return {
    variation: normalizeVariation(record.variation),
    semiotic: asArray(record.semiotic).map(normalizeTransformation),
    communicative: asArray(record.communicative).map(normalizeEpisode),
    misunderstandings: asArray(record.misunderstandings).map(normalizeMisunderstanding),
    metacognition: asArray(record.metacognition).map(normalizeMetacognition),
  };
}

function filled(value: string): boolean {
  return value.trim().length > 0;
}

export function isFrameworkEmpty(
  data: InstitutionalAnalysis | undefined,
  key: FrameworkKey,
): boolean {
  const analysis = normalizeInstitutional(data);
  switch (key) {
    case "variation": {
      const variation = analysis.variation;
      return (
        !filled(variation.learningObject) &&
        !filled(variation.criticalAspect) &&
        !filled(variation.expectedDiscernment) &&
        variation.patterns.length === 0 &&
        variation.dimensions.length === 0
      );
    }
    case "semiotic":
      return analysis.semiotic.length === 0;
    case "communicative":
      return analysis.communicative.length === 0;
    case "misunderstandings":
      return analysis.misunderstandings.length === 0;
    case "metacognition":
      return analysis.metacognition.length === 0;
  }
}

export function isInstitutionalEmpty(data: InstitutionalAnalysis | undefined): boolean {
  return FRAMEWORK_KEYS.every((key) => isFrameworkEmpty(data, key));
}

/** Repeatable entries only. Variation notes without a pattern or dimension count as zero. */
export function frameworkEntryCount(
  data: InstitutionalAnalysis | undefined,
  key: FrameworkKey,
): number {
  const analysis = normalizeInstitutional(data);
  switch (key) {
    case "variation":
      return analysis.variation.patterns.length + analysis.variation.dimensions.length;
    case "semiotic":
      return analysis.semiotic.length;
    case "communicative":
      return analysis.communicative.length;
    case "misunderstandings":
      return analysis.misunderstandings.length;
    case "metacognition":
      return analysis.metacognition.length;
  }
}

export function frameworkNotesOnly(
  data: InstitutionalAnalysis | undefined,
  key: FrameworkKey,
): boolean {
  return (
    key === "variation" &&
    !isFrameworkEmpty(data, key) &&
    frameworkEntryCount(data, key) === 0
  );
}

function firstText(parts: string[]): string {
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed) return trimmed;
  }
  return "";
}

export function frameworkPreview(
  data: InstitutionalAnalysis | undefined,
  key: FrameworkKey,
): string {
  const analysis = normalizeInstitutional(data);
  switch (key) {
    case "variation":
      return firstText([
        analysis.variation.learningObject,
        analysis.variation.criticalAspect,
        analysis.variation.expectedDiscernment,
        ...analysis.variation.dimensions.flatMap((dimension) => [
          dimension.whatVaries,
          dimension.relevance,
        ]),
      ]);
    case "semiotic":
      return firstText(
        analysis.semiotic.flatMap((item) => [item.description, item.expectedOutcome]),
      );
    case "communicative":
      return firstText(
        analysis.communicative.flatMap((item) => [item.expectedStudentContribution]),
      );
    case "misunderstandings":
      return firstText(
        analysis.misunderstandings.flatMap((item) => [
          item.description,
          item.scaffoldingStrategy,
        ]),
      );
    case "metacognition":
      return firstText(
        analysis.metacognition.flatMap((item) => [item.prompt, item.evidence]),
      );
  }
}

function stripIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripIds);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (key === "id") continue;
      out[key] = stripIds(child);
    }
    return out;
  }
  return value;
}

export function institutionalFingerprint(data: unknown): string {
  return JSON.stringify(stripIds(normalizeInstitutional(data)));
}

export function frameworkFingerprint(data: unknown, key: FrameworkKey): string {
  const analysis = normalizeInstitutional(data);
  return JSON.stringify(stripIds(analysis[key]));
}

function prune(value: unknown): unknown {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const next = value.map(prune).filter((item) => item !== undefined);
    return next.length > 0 ? next : undefined;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      const pruned = prune(child);
      if (pruned !== undefined) out[key] = pruned;
    }
    return Object.keys(out).length > 0 ? out : undefined;
  }
  return undefined;
}

/**
 * Compact structured snapshot for a future or current language model.
 * Null means the teacher has not used any lens on this segment.
 */
export function institutionalForAi(data: unknown): unknown | null {
  return prune(normalizeInstitutional(data)) ?? null;
}
