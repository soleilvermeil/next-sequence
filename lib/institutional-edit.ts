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
  emptyVariation,
  newId,
  normalizeInstitutional,
  type AnticipatedMisunderstanding,
  type CommunicativeEpisode,
  type DiscourseMoveEntry,
  type InstitutionalAnalysis,
  type MetacognitiveEpisode,
  type SemioticTransformation,
  type TheoryOfVariation,
  type VariationDimension,
  type VariationPatternEntry,
} from "./institutional";

export type EditResult =
  | { ok: true; analysis: InstitutionalAnalysis }
  | { ok: false; error: string };

const LENS_KEYS = [
  "variation",
  "semiotic",
  "communicative",
  "misunderstandings",
  "metacognition",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function rejectUnknown(record: Record<string, unknown>, allowed: readonly string[], where: string): string | null {
  const extra = Object.keys(record).filter((key) => !allowed.includes(key));
  if (extra.length === 0) return null;
  return `${where} has unexpected field(s): ${extra.join(", ")}. Expected: ${allowed.join(", ")}.`;
}

function textField(value: unknown, field: string): { ok: true; value: string } | { ok: false; error: string } {
  if (value === null) return { ok: true, value: "" };
  if (typeof value !== "string") return { ok: false, error: `${field} must be a string.` };
  return { ok: true, value };
}

function enumField<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): { ok: true; value: T | "" } | { ok: false; error: string } {
  if (value === null || value === undefined || value === "") return { ok: true, value: "" };
  if (typeof value !== "string") return { ok: false, error: `${field} must be a string.` };
  const found = allowed.find((item) => item.toLowerCase() === value.trim().toLowerCase());
  if (!found) {
    return { ok: false, error: `${field} must be one of: ${allowed.join(", ")}.` };
  }
  return { ok: true, value: found };
}

function entryId(value: unknown): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  return newId();
}

function parseList<T>(
  value: unknown,
  field: string,
  parseItem: (item: unknown, index: number) => { ok: true; value: T } | { ok: false; error: string },
): { ok: true; value: T[] } | { ok: false; error: string } {
  if (!Array.isArray(value)) return { ok: false, error: `${field} must be an array.` };
  const items: T[] = [];
  for (let index = 0; index < value.length; index++) {
    const parsed = parseItem(value[index], index);
    if (!parsed.ok) return parsed;
    items.push(parsed.value);
  }
  return { ok: true, value: items };
}

function parsePattern(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `patterns[${index}] must be an object.` };
  const unexpected = rejectUnknown(item, ["id", "pattern"], `patterns[${index}]`);
  if (unexpected) return { ok: false as const, error: unexpected };
  const pattern = enumField(item.pattern, VARIATION_PATTERNS, `patterns[${index}].pattern`);
  if (!pattern.ok) return pattern;
  const entry: VariationPatternEntry = { id: entryId(item.id), pattern: pattern.value };
  return { ok: true as const, value: entry };
}

function parseDimension(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `dimensions[${index}] must be an object.` };
  const unexpected = rejectUnknown(
    item,
    ["id", "whatVaries", "invariant", "relevance"],
    `dimensions[${index}]`,
  );
  if (unexpected) return { ok: false as const, error: unexpected };
  const whatVaries = textField(item.whatVaries ?? "", `dimensions[${index}].whatVaries`);
  if (!whatVaries.ok) return whatVaries;
  const invariant = textField(item.invariant ?? "", `dimensions[${index}].invariant`);
  if (!invariant.ok) return invariant;
  const relevance = textField(item.relevance ?? "", `dimensions[${index}].relevance`);
  if (!relevance.ok) return relevance;
  const entry: VariationDimension = {
    id: entryId(item.id),
    whatVaries: whatVaries.value,
    invariant: invariant.value,
    relevance: relevance.value,
  };
  return { ok: true as const, value: entry };
}

function patchVariation(current: TheoryOfVariation, patch: unknown): { ok: true; value: TheoryOfVariation } | { ok: false; error: string } {
  if (patch === null) return { ok: true, value: emptyVariation() };
  if (!isRecord(patch)) return { ok: false, error: "variation must be an object or null." };
  const unexpected = rejectUnknown(
    patch,
    ["learningObject", "criticalAspect", "expectedDiscernment", "patterns", "dimensions"],
    "variation",
  );
  if (unexpected) return { ok: false, error: unexpected };

  const next: TheoryOfVariation = {
    ...current,
    patterns: current.patterns.map((item) => ({ ...item })),
    dimensions: current.dimensions.map((item) => ({ ...item })),
  };
  if ("learningObject" in patch) {
    const parsed = textField(patch.learningObject, "variation.learningObject");
    if (!parsed.ok) return parsed;
    next.learningObject = parsed.value;
  }
  if ("criticalAspect" in patch) {
    const parsed = textField(patch.criticalAspect, "variation.criticalAspect");
    if (!parsed.ok) return parsed;
    next.criticalAspect = parsed.value;
  }
  if ("expectedDiscernment" in patch) {
    const parsed = textField(patch.expectedDiscernment, "variation.expectedDiscernment");
    if (!parsed.ok) return parsed;
    next.expectedDiscernment = parsed.value;
  }
  if ("patterns" in patch) {
    const parsed = parseList(patch.patterns, "variation.patterns", parsePattern);
    if (!parsed.ok) return parsed;
    next.patterns = parsed.value;
  }
  if ("dimensions" in patch) {
    const parsed = parseList(patch.dimensions, "variation.dimensions", parseDimension);
    if (!parsed.ok) return parsed;
    next.dimensions = parsed.value;
  }
  return { ok: true, value: next };
}

function parseTransformation(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `semiotic[${index}] must be an object.` };
  const unexpected = rejectUnknown(
    item,
    ["id", "sourceRegister", "targetRegister", "transformationType", "description", "potentialDifficulties", "expectedOutcome"],
    `semiotic[${index}]`,
  );
  if (unexpected) return { ok: false as const, error: unexpected };
  const sourceRegister = enumField(item.sourceRegister, REGISTERS, `semiotic[${index}].sourceRegister`);
  if (!sourceRegister.ok) return sourceRegister;
  const targetRegister = enumField(item.targetRegister, REGISTERS, `semiotic[${index}].targetRegister`);
  if (!targetRegister.ok) return targetRegister;
  const transformationType = enumField(
    item.transformationType,
    TRANSFORMATION_TYPES,
    `semiotic[${index}].transformationType`,
  );
  if (!transformationType.ok) return transformationType;
  const description = textField(item.description ?? "", `semiotic[${index}].description`);
  if (!description.ok) return description;
  const potentialDifficulties = textField(
    item.potentialDifficulties ?? "",
    `semiotic[${index}].potentialDifficulties`,
  );
  if (!potentialDifficulties.ok) return potentialDifficulties;
  const expectedOutcome = textField(item.expectedOutcome ?? "", `semiotic[${index}].expectedOutcome`);
  if (!expectedOutcome.ok) return expectedOutcome;
  const entry: SemioticTransformation = {
    id: entryId(item.id),
    sourceRegister: sourceRegister.value,
    targetRegister: targetRegister.value,
    transformationType: transformationType.value,
    description: description.value,
    potentialDifficulties: potentialDifficulties.value,
    expectedOutcome: expectedOutcome.value,
  };
  return { ok: true as const, value: entry };
}

function parseMove(item: unknown, index: number, episodeIndex: number) {
  if (!isRecord(item)) {
    return { ok: false as const, error: `communicative[${episodeIndex}].discourseMoves[${index}] must be an object.` };
  }
  const where = `communicative[${episodeIndex}].discourseMoves[${index}]`;
  const unexpected = rejectUnknown(item, ["id", "move", "note"], where);
  if (unexpected) return { ok: false as const, error: unexpected };
  const move = enumField(item.move, DISCOURSE_MOVES, `${where}.move`);
  if (!move.ok) return move;
  const note = textField(item.note ?? "", `${where}.note`);
  if (!note.ok) return note;
  const entry: DiscourseMoveEntry = { id: entryId(item.id), move: move.value, note: note.value };
  return { ok: true as const, value: entry };
}

function parseEpisode(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `communicative[${index}] must be an object.` };
  const unexpected = rejectUnknown(
    item,
    [
      "id",
      "interactionPattern",
      "communicativeApproach",
      "primarySpeakers",
      "teacherIntention",
      "discourseMoves",
      "expectedStudentContribution",
    ],
    `communicative[${index}]`,
  );
  if (unexpected) return { ok: false as const, error: unexpected };
  const interactionPattern = enumField(
    item.interactionPattern,
    INTERACTION_PATTERNS,
    `communicative[${index}].interactionPattern`,
  );
  if (!interactionPattern.ok) return interactionPattern;
  const communicativeApproach = enumField(
    item.communicativeApproach,
    COMMUNICATIVE_APPROACHES,
    `communicative[${index}].communicativeApproach`,
  );
  if (!communicativeApproach.ok) return communicativeApproach;
  const primarySpeakers = enumField(item.primarySpeakers, SPEAKERS, `communicative[${index}].primarySpeakers`);
  if (!primarySpeakers.ok) return primarySpeakers;
  const teacherIntention = enumField(item.teacherIntention, INTENTIONS, `communicative[${index}].teacherIntention`);
  if (!teacherIntention.ok) return teacherIntention;
  const expectedStudentContribution = textField(
    item.expectedStudentContribution ?? "",
    `communicative[${index}].expectedStudentContribution`,
  );
  if (!expectedStudentContribution.ok) return expectedStudentContribution;
  const moves = parseList(
    item.discourseMoves ?? [],
    `communicative[${index}].discourseMoves`,
    (move, moveIndex) => parseMove(move, moveIndex, index),
  );
  if (!moves.ok) return moves;
  const entry: CommunicativeEpisode = {
    id: entryId(item.id),
    interactionPattern: interactionPattern.value,
    communicativeApproach: communicativeApproach.value,
    primarySpeakers: primarySpeakers.value,
    teacherIntention: teacherIntention.value,
    discourseMoves: moves.value,
    expectedStudentContribution: expectedStudentContribution.value,
  };
  return { ok: true as const, value: entry };
}

function parseMisunderstanding(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `misunderstandings[${index}] must be an object.` };
  const unexpected = rejectUnknown(
    item,
    ["id", "description", "type", "expectedIntellectualActivity", "primaryToSecondary", "scaffoldingStrategy", "evidence"],
    `misunderstandings[${index}]`,
  );
  if (unexpected) return { ok: false as const, error: unexpected };
  const description = textField(item.description ?? "", `misunderstandings[${index}].description`);
  if (!description.ok) return description;
  const type = enumField(item.type, MISUNDERSTANDING_TYPES, `misunderstandings[${index}].type`);
  if (!type.ok) return type;
  const expectedIntellectualActivity = enumField(
    item.expectedIntellectualActivity,
    INTELLECTUAL_ACTIVITIES,
    `misunderstandings[${index}].expectedIntellectualActivity`,
  );
  if (!expectedIntellectualActivity.ok) return expectedIntellectualActivity;
  const primaryToSecondary = textField(
    item.primaryToSecondary ?? "",
    `misunderstandings[${index}].primaryToSecondary`,
  );
  if (!primaryToSecondary.ok) return primaryToSecondary;
  const scaffoldingStrategy = textField(
    item.scaffoldingStrategy ?? "",
    `misunderstandings[${index}].scaffoldingStrategy`,
  );
  if (!scaffoldingStrategy.ok) return scaffoldingStrategy;
  const evidence = textField(item.evidence ?? "", `misunderstandings[${index}].evidence`);
  if (!evidence.ok) return evidence;
  const entry: AnticipatedMisunderstanding = {
    id: entryId(item.id),
    description: description.value,
    type: type.value,
    expectedIntellectualActivity: expectedIntellectualActivity.value,
    primaryToSecondary: primaryToSecondary.value,
    scaffoldingStrategy: scaffoldingStrategy.value,
    evidence: evidence.value,
  };
  return { ok: true as const, value: entry };
}

function parseMetacognition(item: unknown, index: number) {
  if (!isRecord(item)) return { ok: false as const, error: `metacognition[${index}] must be an object.` };
  const unexpected = rejectUnknown(
    item,
    ["id", "phase", "prompt", "reflectionFocus", "expectedStudentAction", "evidence"],
    `metacognition[${index}]`,
  );
  if (unexpected) return { ok: false as const, error: unexpected };
  const phase = enumField(item.phase, METACOGNITIVE_PHASES, `metacognition[${index}].phase`);
  if (!phase.ok) return phase;
  const prompt = textField(item.prompt ?? "", `metacognition[${index}].prompt`);
  if (!prompt.ok) return prompt;
  const reflectionFocus = enumField(
    item.reflectionFocus,
    REFLECTION_FOCI,
    `metacognition[${index}].reflectionFocus`,
  );
  if (!reflectionFocus.ok) return reflectionFocus;
  const expectedStudentAction = enumField(
    item.expectedStudentAction,
    STUDENT_ACTIONS,
    `metacognition[${index}].expectedStudentAction`,
  );
  if (!expectedStudentAction.ok) return expectedStudentAction;
  const evidence = textField(item.evidence ?? "", `metacognition[${index}].evidence`);
  if (!evidence.ok) return evidence;
  const entry: MetacognitiveEpisode = {
    id: entryId(item.id),
    phase: phase.value,
    prompt: prompt.value,
    reflectionFocus: reflectionFocus.value,
    expectedStudentAction: expectedStudentAction.value,
    evidence: evidence.value,
  };
  return { ok: true as const, value: entry };
}

/**
 * Apply a partial institutional edit.
 * Omitted lenses stay as they are. `null` clears a lens.
 * A provided array replaces that lens's list. Variation scalars are patched independently of its lists.
 */
export function applyInstitutionalEdit(current: unknown, patch: unknown): EditResult {
  if (!isRecord(patch)) return { ok: false, error: "Arguments must be an object." };
  const unexpected = rejectUnknown(patch, ["rowId", ...LENS_KEYS], "update_institutional");
  if (unexpected) return { ok: false, error: unexpected };

  const present = LENS_KEYS.filter((key) => key in patch);
  if (present.length === 0) {
    return {
      ok: false,
      error: `Provide at least one lens: ${LENS_KEYS.join(", ")}. Use null to clear a lens.`,
    };
  }

  const analysis = normalizeInstitutional(current);

  if ("variation" in patch) {
    const next = patchVariation(analysis.variation, patch.variation);
    if (!next.ok) return next;
    analysis.variation = next.value;
  }
  if ("semiotic" in patch) {
    if (patch.semiotic === null) analysis.semiotic = [];
    else {
      const parsed = parseList(patch.semiotic, "semiotic", parseTransformation);
      if (!parsed.ok) return parsed;
      analysis.semiotic = parsed.value;
    }
  }
  if ("communicative" in patch) {
    if (patch.communicative === null) analysis.communicative = [];
    else {
      const parsed = parseList(patch.communicative, "communicative", parseEpisode);
      if (!parsed.ok) return parsed;
      analysis.communicative = parsed.value;
    }
  }
  if ("misunderstandings" in patch) {
    if (patch.misunderstandings === null) analysis.misunderstandings = [];
    else {
      const parsed = parseList(patch.misunderstandings, "misunderstandings", parseMisunderstanding);
      if (!parsed.ok) return parsed;
      analysis.misunderstandings = parsed.value;
    }
  }
  if ("metacognition" in patch) {
    if (patch.metacognition === null) analysis.metacognition = [];
    else {
      const parsed = parseList(patch.metacognition, "metacognition", parseMetacognition);
      if (!parsed.ok) return parsed;
      analysis.metacognition = parsed.value;
    }
  }

  return { ok: true, analysis };
}
