import * as XLSX from "xlsx";
import type { ActivityRow } from "./types";
import {
  blankEpisode,
  emptyInstitutional,
  isInstitutionalEmpty,
  newId,
  normalizeInstitutional,
  type CommunicativeEpisode,
  type InstitutionalAnalysis,
} from "./institutional";

/** Stable sheet names (31-character Excel limit). Codes, not translated labels. */
export const INSTITUTIONAL_SHEETS = {
  variation: "InstVariation",
  patterns: "InstVarPatterns",
  dimensions: "InstVarDimensions",
  semiotic: "InstSemiotic",
  communicative: "InstCommunicative",
  moves: "InstDiscourseMoves",
  misunderstandings: "InstMisunderstandings",
  metacognition: "InstMetacognition",
} as const;

const VARIATION_HEADERS = [
  "segment",
  "learningObject",
  "criticalAspect",
  "expectedDiscernment",
] as const;

const PATTERN_HEADERS = ["segment", "pattern"] as const;

const DIMENSION_HEADERS = ["segment", "whatVaries", "invariant", "relevance"] as const;

const SEMIOTIC_HEADERS = [
  "segment",
  "sourceRegister",
  "targetRegister",
  "transformationType",
  "description",
  "potentialDifficulties",
  "expectedOutcome",
] as const;

const COMMUNICATIVE_HEADERS = [
  "segment",
  "episode",
  "interactionPattern",
  "communicativeApproach",
  "primarySpeakers",
  "teacherIntention",
  "expectedStudentContribution",
] as const;

const MOVE_HEADERS = ["segment", "episode", "move", "note"] as const;

const MISUNDERSTANDING_HEADERS = [
  "segment",
  "description",
  "type",
  "expectedIntellectualActivity",
  "primaryToSecondary",
  "scaffoldingStrategy",
  "evidence",
] as const;

const METACOGNITION_HEADERS = [
  "segment",
  "phase",
  "prompt",
  "reflectionFocus",
  "expectedStudentAction",
  "evidence",
] as const;

type SheetRow = Record<string, string | number>;

function appendSheet(
  book: XLSX.WorkBook,
  name: string,
  rows: SheetRow[],
  header: readonly string[],
) {
  if (rows.length === 0) return;
  const sheet = XLSX.utils.json_to_sheet(rows, { header: [...header] });
  XLSX.utils.book_append_sheet(book, sheet, name);
}

function analysisOf(row: ActivityRow): InstitutionalAnalysis {
  return normalizeInstitutional(row.institutional);
}

/** Append one sheet per repeatable structure. Omitted entirely when every module is empty. */
export function appendInstitutionalSheets(book: XLSX.WorkBook, rows: ActivityRow[]): void {
  if (rows.every((row) => isInstitutionalEmpty(row.institutional))) return;

  const variation: SheetRow[] = [];
  const patterns: SheetRow[] = [];
  const dimensions: SheetRow[] = [];
  const semiotic: SheetRow[] = [];
  const communicative: SheetRow[] = [];
  const moves: SheetRow[] = [];
  const misunderstandings: SheetRow[] = [];
  const metacognition: SheetRow[] = [];

  rows.forEach((row, index) => {
    const segment = index + 1;
    const analysis = analysisOf(row);
    const variationModule = analysis.variation;

    if (
      variationModule.learningObject ||
      variationModule.criticalAspect ||
      variationModule.expectedDiscernment
    ) {
      variation.push({
        segment,
        learningObject: variationModule.learningObject,
        criticalAspect: variationModule.criticalAspect,
        expectedDiscernment: variationModule.expectedDiscernment,
      });
    }

    for (const pattern of variationModule.patterns) {
      patterns.push({ segment, pattern: pattern.pattern });
    }
    for (const dimension of variationModule.dimensions) {
      dimensions.push({
        segment,
        whatVaries: dimension.whatVaries,
        invariant: dimension.invariant,
        relevance: dimension.relevance,
      });
    }

    for (const item of analysis.semiotic) {
      semiotic.push({
        segment,
        sourceRegister: item.sourceRegister,
        targetRegister: item.targetRegister,
        transformationType: item.transformationType,
        description: item.description,
        potentialDifficulties: item.potentialDifficulties,
        expectedOutcome: item.expectedOutcome,
      });
    }

    analysis.communicative.forEach((episode, episodeIndex) => {
      const episodeNumber = episodeIndex + 1;
      communicative.push({
        segment,
        episode: episodeNumber,
        interactionPattern: episode.interactionPattern,
        communicativeApproach: episode.communicativeApproach,
        primarySpeakers: episode.primarySpeakers,
        teacherIntention: episode.teacherIntention,
        expectedStudentContribution: episode.expectedStudentContribution,
      });
      for (const move of episode.discourseMoves) {
        moves.push({
          segment,
          episode: episodeNumber,
          move: move.move,
          note: move.note,
        });
      }
    });

    for (const item of analysis.misunderstandings) {
      misunderstandings.push({
        segment,
        description: item.description,
        type: item.type,
        expectedIntellectualActivity: item.expectedIntellectualActivity,
        primaryToSecondary: item.primaryToSecondary,
        scaffoldingStrategy: item.scaffoldingStrategy,
        evidence: item.evidence,
      });
    }

    for (const item of analysis.metacognition) {
      metacognition.push({
        segment,
        phase: item.phase,
        prompt: item.prompt,
        reflectionFocus: item.reflectionFocus,
        expectedStudentAction: item.expectedStudentAction,
        evidence: item.evidence,
      });
    }
  });

  appendSheet(book, INSTITUTIONAL_SHEETS.variation, variation, VARIATION_HEADERS);
  appendSheet(book, INSTITUTIONAL_SHEETS.patterns, patterns, PATTERN_HEADERS);
  appendSheet(book, INSTITUTIONAL_SHEETS.dimensions, dimensions, DIMENSION_HEADERS);
  appendSheet(book, INSTITUTIONAL_SHEETS.semiotic, semiotic, SEMIOTIC_HEADERS);
  appendSheet(book, INSTITUTIONAL_SHEETS.communicative, communicative, COMMUNICATIVE_HEADERS);
  appendSheet(book, INSTITUTIONAL_SHEETS.moves, moves, MOVE_HEADERS);
  appendSheet(
    book,
    INSTITUTIONAL_SHEETS.misunderstandings,
    misunderstandings,
    MISUNDERSTANDING_HEADERS,
  );
  appendSheet(book, INSTITUTIONAL_SHEETS.metacognition, metacognition, METACOGNITION_HEADERS);
}

function sheetRecords(book: XLSX.WorkBook, name: string): Record<string, unknown>[] {
  const sheet = book.Sheets[name];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });
}

function cell(row: Record<string, unknown>, key: string): string {
  const value = row[key];
  if (value === null || value === undefined) return "";
  return String(value);
}

function rowHasContent(row: Record<string, unknown>, ignore: string[]): boolean {
  return Object.entries(row).some(
    ([key, value]) => !ignore.includes(key) && String(value ?? "").trim().length > 0,
  );
}

/**
 * Read institutional sheets onto segment indexes (1-based `segment` column).
 * Unknown segment numbers are returned so the importer can warn.
 * Entry ids are new; the sheet is the source of structure, not of client ids.
 */
export function readInstitutionalSheets(
  book: XLSX.WorkBook,
  rowCount: number,
): { analyses: InstitutionalAnalysis[]; orphanSegments: string[] } {
  const analyses = Array.from({ length: rowCount }, () => emptyInstitutional());
  const orphans = new Set<string>();

  const takeSegment = (row: Record<string, unknown>, ignore: string[]): number | null => {
    const raw = cell(row, "segment").trim();
    if (!raw) {
      if (rowHasContent(row, ["segment", ...ignore])) orphans.add("(blank)");
      return null;
    }
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > rowCount) {
      orphans.add(raw);
      return null;
    }
    return n - 1;
  };

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.variation)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    const variation = analyses[index].variation;
    variation.learningObject = cell(row, "learningObject");
    variation.criticalAspect = cell(row, "criticalAspect");
    variation.expectedDiscernment = cell(row, "expectedDiscernment");
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.patterns)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    analyses[index].variation.patterns.push({
      id: newId(),
      pattern: cell(row, "pattern") as InstitutionalAnalysis["variation"]["patterns"][number]["pattern"],
    });
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.dimensions)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    analyses[index].variation.dimensions.push({
      id: newId(),
      whatVaries: cell(row, "whatVaries"),
      invariant: cell(row, "invariant"),
      relevance: cell(row, "relevance"),
    });
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.semiotic)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    analyses[index].semiotic.push({
      id: newId(),
      sourceRegister: cell(row, "sourceRegister") as InstitutionalAnalysis["semiotic"][number]["sourceRegister"],
      targetRegister: cell(row, "targetRegister") as InstitutionalAnalysis["semiotic"][number]["targetRegister"],
      transformationType: cell(row, "transformationType") as InstitutionalAnalysis["semiotic"][number]["transformationType"],
      description: cell(row, "description"),
      potentialDifficulties: cell(row, "potentialDifficulties"),
      expectedOutcome: cell(row, "expectedOutcome"),
    });
  }

  const episodes = new Map<number, Map<number, CommunicativeEpisode>>();
  const episodeMax = new Map<number, number>();

  const ensureEpisode = (segment: number, episodeNumber: number): CommunicativeEpisode => {
    let byEpisode = episodes.get(segment);
    if (!byEpisode) {
      byEpisode = new Map();
      episodes.set(segment, byEpisode);
    }
    let episode = byEpisode.get(episodeNumber);
    if (!episode) {
      episode = blankEpisode();
      byEpisode.set(episodeNumber, episode);
    }
    episodeMax.set(segment, Math.max(episodeMax.get(segment) ?? 0, episodeNumber));
    return episode;
  };

  const episodeNumberFor = (
    segment: number,
    raw: string,
    mode: "create" | "attach",
  ): number => {
    const trimmed = raw.trim();
    const n = Number(trimmed);
    if (trimmed && Number.isInteger(n) && n > 0) return n;
    const current = episodeMax.get(segment) ?? 0;
    if (mode === "attach" && current > 0) return current;
    return current + 1;
  };

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.communicative)) {
    const index = takeSegment(row, ["episode"]);
    if (index === null) continue;
    const episode = ensureEpisode(
      index,
      episodeNumberFor(index, cell(row, "episode"), "create"),
    );
    episode.interactionPattern = cell(row, "interactionPattern") as CommunicativeEpisode["interactionPattern"];
    episode.communicativeApproach = cell(row, "communicativeApproach") as CommunicativeEpisode["communicativeApproach"];
    episode.primarySpeakers = cell(row, "primarySpeakers") as CommunicativeEpisode["primarySpeakers"];
    episode.teacherIntention = cell(row, "teacherIntention") as CommunicativeEpisode["teacherIntention"];
    episode.expectedStudentContribution = cell(row, "expectedStudentContribution");
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.moves)) {
    const index = takeSegment(row, ["episode"]);
    if (index === null) continue;
    const episode = ensureEpisode(
      index,
      episodeNumberFor(index, cell(row, "episode"), "attach"),
    );
    episode.discourseMoves.push({
      id: newId(),
      move: cell(row, "move") as CommunicativeEpisode["discourseMoves"][number]["move"],
      note: cell(row, "note"),
    });
  }

  for (const [segment, byEpisode] of episodes) {
    const ordered = [...byEpisode.entries()].sort((a, b) => a[0] - b[0]);
    analyses[segment].communicative = ordered.map(([, episode]) => episode);
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.misunderstandings)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    analyses[index].misunderstandings.push({
      id: newId(),
      description: cell(row, "description"),
      type: cell(row, "type") as InstitutionalAnalysis["misunderstandings"][number]["type"],
      expectedIntellectualActivity: cell(row, "expectedIntellectualActivity") as InstitutionalAnalysis["misunderstandings"][number]["expectedIntellectualActivity"],
      primaryToSecondary: cell(row, "primaryToSecondary"),
      scaffoldingStrategy: cell(row, "scaffoldingStrategy"),
      evidence: cell(row, "evidence"),
    });
  }

  for (const row of sheetRecords(book, INSTITUTIONAL_SHEETS.metacognition)) {
    const index = takeSegment(row, []);
    if (index === null) continue;
    analyses[index].metacognition.push({
      id: newId(),
      phase: cell(row, "phase") as InstitutionalAnalysis["metacognition"][number]["phase"],
      prompt: cell(row, "prompt"),
      reflectionFocus: cell(row, "reflectionFocus") as InstitutionalAnalysis["metacognition"][number]["reflectionFocus"],
      expectedStudentAction: cell(row, "expectedStudentAction") as InstitutionalAnalysis["metacognition"][number]["expectedStudentAction"],
      evidence: cell(row, "evidence"),
    });
  }

  return {
    analyses: analyses.map((analysis) => normalizeInstitutional(analysis)),
    orphanSegments: [...orphans],
  };
}

export function institutionalSheetsPresent(book: XLSX.WorkBook): boolean {
  return Object.values(INSTITUTIONAL_SHEETS).some((name) => book.Sheets[name]);
}
