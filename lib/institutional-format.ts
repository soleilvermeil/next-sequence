import type { ActivityRow } from "./types";
import {
  isFrameworkEmpty,
  normalizeInstitutional,
  type AnticipatedMisunderstanding,
  type CommunicativeEpisode,
  type MetacognitiveEpisode,
  type SemioticTransformation,
  type TheoryOfVariation,
} from "./institutional";

export type Translate = (key: string, options?: Record<string, unknown>) => string;

export interface AppendixLine {
  text: string;
  indent: number;
  bold?: boolean;
}

export interface AppendixBlock {
  title: string;
  lines: AppendixLine[];
}

function optionLabel(t: Translate, group: string, code: string): string {
  if (!code) return "";
  return t(`institutional.options.${group}.${code}`);
}

function pushField(
  lines: AppendixLine[],
  label: string,
  value: string,
  indent: number,
) {
  const trimmed = value.trim();
  if (!trimmed) return;
  lines.push({ text: `${label}: ${trimmed}`, indent });
}

function pushOption(
  lines: AppendixLine[],
  t: Translate,
  label: string,
  group: string,
  code: string,
  indent: number,
) {
  pushField(lines, label, optionLabel(t, group, code), indent);
}

function variationLines(t: Translate, variation: TheoryOfVariation): AppendixLine[] {
  const lines: AppendixLine[] = [];
  pushField(lines, t("institutional.variation.learningObject"), variation.learningObject, 1);
  pushField(lines, t("institutional.variation.criticalAspect"), variation.criticalAspect, 1);
  const patterns = variation.patterns
    .map((entry) => optionLabel(t, "variationPattern", entry.pattern))
    .filter(Boolean);
  if (patterns.length > 0) {
    lines.push({
      text: `${t("institutional.variation.patternsTitle")}: ${patterns.join("; ")}`,
      indent: 1,
    });
  }
  variation.dimensions.forEach((dimension, index) => {
    const nested: AppendixLine[] = [];
    pushField(nested, t("institutional.variation.whatVaries"), dimension.whatVaries, 2);
    pushField(nested, t("institutional.variation.invariant"), dimension.invariant, 2);
    pushField(nested, t("institutional.variation.relevance"), dimension.relevance, 2);
    if (nested.length === 0) return;
    lines.push({
      text: t("institutional.variation.dimensionLabel", { n: index + 1 }),
      indent: 1,
      bold: true,
    });
    lines.push(...nested);
  });
  pushField(
    lines,
    t("institutional.variation.expectedDiscernment"),
    variation.expectedDiscernment,
    1,
  );
  return lines;
}

function semioticLines(t: Translate, items: SemioticTransformation[]): AppendixLine[] {
  const lines: AppendixLine[] = [];
  items.forEach((item, index) => {
    const nested: AppendixLine[] = [];
    pushOption(nested, t, t("institutional.semiotic.sourceRegister"), "register", item.sourceRegister, 2);
    pushOption(nested, t, t("institutional.semiotic.targetRegister"), "register", item.targetRegister, 2);
    pushOption(
      nested,
      t,
      t("institutional.semiotic.transformationType"),
      "transformationType",
      item.transformationType,
      2,
    );
    pushField(nested, t("institutional.semiotic.description"), item.description, 2);
    pushField(nested, t("institutional.semiotic.potentialDifficulties"), item.potentialDifficulties, 2);
    pushField(nested, t("institutional.semiotic.expectedOutcome"), item.expectedOutcome, 2);
    if (nested.length === 0) return;
    lines.push({
      text: t("institutional.semiotic.transformationLabel", { n: index + 1 }),
      indent: 1,
      bold: true,
    });
    lines.push(...nested);
  });
  return lines;
}

function communicativeLines(t: Translate, items: CommunicativeEpisode[]): AppendixLine[] {
  const lines: AppendixLine[] = [];
  items.forEach((item, index) => {
    const nested: AppendixLine[] = [];
    pushOption(
      nested,
      t,
      t("institutional.communicative.interactionPattern"),
      "interaction",
      item.interactionPattern,
      2,
    );
    pushOption(
      nested,
      t,
      t("institutional.communicative.communicativeApproach"),
      "approach",
      item.communicativeApproach,
      2,
    );
    pushOption(nested, t, t("institutional.communicative.primarySpeakers"), "speaker", item.primarySpeakers, 2);
    pushOption(nested, t, t("institutional.communicative.teacherIntention"), "intention", item.teacherIntention, 2);
    const moves = item.discourseMoves
      .map((move) => {
        const label = optionLabel(t, "discourseMove", move.move);
        const note = move.note.trim();
        if (label && note) return `${label} (${note})`;
        return label || note;
      })
      .filter(Boolean);
    if (moves.length > 0) {
      nested.push({
        text: `${t("institutional.communicative.movesTitle")}: ${moves.join("; ")}`,
        indent: 2,
      });
    }
    pushField(
      nested,
      t("institutional.communicative.expectedStudentContribution"),
      item.expectedStudentContribution,
      2,
    );
    if (nested.length === 0) return;
    lines.push({
      text: t("institutional.communicative.episodeLabel", { n: index + 1 }),
      indent: 1,
      bold: true,
    });
    lines.push(...nested);
  });
  return lines;
}

function misunderstandingLines(
  t: Translate,
  items: AnticipatedMisunderstanding[],
): AppendixLine[] {
  const lines: AppendixLine[] = [];
  items.forEach((item, index) => {
    const nested: AppendixLine[] = [];
    pushField(nested, t("institutional.misunderstandings.description"), item.description, 2);
    pushOption(nested, t, t("institutional.misunderstandings.type"), "misunderstandingType", item.type, 2);
    pushOption(
      nested,
      t,
      t("institutional.misunderstandings.expectedActivity"),
      "intellectualActivity",
      item.expectedIntellectualActivity,
      2,
    );
    pushField(nested, t("institutional.misunderstandings.primaryToSecondary"), item.primaryToSecondary, 2);
    pushField(nested, t("institutional.misunderstandings.scaffolding"), item.scaffoldingStrategy, 2);
    pushField(nested, t("institutional.misunderstandings.evidence"), item.evidence, 2);
    if (nested.length === 0) return;
    lines.push({
      text: t("institutional.misunderstandings.entryLabel", { n: index + 1 }),
      indent: 1,
      bold: true,
    });
    lines.push(...nested);
  });
  return lines;
}

function metacognitionLines(t: Translate, items: MetacognitiveEpisode[]): AppendixLine[] {
  const lines: AppendixLine[] = [];
  items.forEach((item, index) => {
    const nested: AppendixLine[] = [];
    pushOption(nested, t, t("institutional.metacognition.phase"), "phase", item.phase, 2);
    pushField(nested, t("institutional.metacognition.prompt"), item.prompt, 2);
    pushOption(
      nested,
      t,
      t("institutional.metacognition.reflectionFocus"),
      "reflectionFocus",
      item.reflectionFocus,
      2,
    );
    pushOption(
      nested,
      t,
      t("institutional.metacognition.expectedAction"),
      "studentAction",
      item.expectedStudentAction,
      2,
    );
    pushField(nested, t("institutional.metacognition.evidence"), item.evidence, 2);
    if (nested.length === 0) return;
    lines.push({
      text: t("institutional.metacognition.episodeLabel", { n: index + 1 }),
      indent: 1,
      bold: true,
    });
    lines.push(...nested);
  });
  return lines;
}

function withHeading(heading: string, lines: AppendixLine[]): AppendixLine[] {
  if (lines.length === 0) return [];
  return [{ text: heading, indent: 0, bold: true }, ...lines];
}

function moduleHeading(t: Translate, key: string, author: string): string {
  const title = t(`institutional.${key}.title`);
  return author ? `${title} · ${author}` : title;
}

export function institutionalAppendix(rows: ActivityRow[], t: Translate): AppendixBlock[] {
  const blocks: AppendixBlock[] = [];

  rows.forEach((row, index) => {
    const analysis = normalizeInstitutional(row.institutional);
    const lines: AppendixLine[] = [
      ...withHeading(
        moduleHeading(t, "variation", t("institutional.variation.author")),
        isFrameworkEmpty(analysis, "variation") ? [] : variationLines(t, analysis.variation),
      ),
      ...withHeading(
        moduleHeading(t, "semiotic", t("institutional.semiotic.author")),
        isFrameworkEmpty(analysis, "semiotic") ? [] : semioticLines(t, analysis.semiotic),
      ),
      ...withHeading(
        moduleHeading(t, "communicative", t("institutional.communicative.author")),
        isFrameworkEmpty(analysis, "communicative")
          ? []
          : communicativeLines(t, analysis.communicative),
      ),
      ...withHeading(
        moduleHeading(t, "misunderstandings", ""),
        isFrameworkEmpty(analysis, "misunderstandings")
          ? []
          : misunderstandingLines(t, analysis.misunderstandings),
      ),
      ...withHeading(
        moduleHeading(t, "metacognition", ""),
        isFrameworkEmpty(analysis, "metacognition")
          ? []
          : metacognitionLines(t, analysis.metacognition),
      ),
    ];

    if (lines.length === 0) return;
    const activity =
      (row.activityTitle ?? "").trim() ||
      row.activity.trim() ||
      t("common.untitledActivity");
    blocks.push({
      title: `${index + 1}. ${activity}`,
      lines,
    });
  });

  return blocks;
}
