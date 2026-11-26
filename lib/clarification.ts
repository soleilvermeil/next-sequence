/** A short form the assistant shows when it needs context before deciding. */

export const MAX_CLARIFICATION_QUESTIONS = 5;
export const MAX_CLARIFICATION_OPTIONS = 8;

export type ClarificationKind = "single" | "multiple" | "text";

export interface ClarificationOption {
  id: string;
  label: string;
}

export interface ClarificationQuestion {
  id: string;
  kind: ClarificationKind;
  /** Question shown to the teacher. */
  label: string;
  help?: string;
  /** Used by text questions. */
  placeholder?: string;
  /** Used by text questions. */
  multiline?: boolean;
  /** Choice questions only. The form adds an Other field itself. */
  options: ClarificationOption[];
}

export interface ClarificationForm {
  intro: string;
  questions: ClarificationQuestion[];
}

export interface ClarificationAnswer {
  questionId: string;
  /** Option ids chosen for a single or multiple question. */
  selectedOptionIds: string[];
  /** Text typed in the Other field. */
  otherText: string;
  /** Text typed for a text question. */
  text: string;
}

export interface ClarificationResponse {
  status: "answered" | "dismissed";
  answers?: ClarificationAnswer[];
}

const KINDS: readonly ClarificationKind[] = ["single", "multiple", "text"];
const ROOT_FIELDS = ["intro", "questions"];
const QUESTION_FIELDS = ["id", "kind", "label", "help", "placeholder", "multiline", "options"];
const OTHER_LABEL = /^(other|autre)\s*:?$/i;

export type ParseResult =
  | { ok: true; form: ClarificationForm }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function unexpectedFields(
  value: Record<string, unknown>,
  allowed: string[],
  where: string,
): string | null {
  const extra = Object.keys(value).filter((key) => !allowed.includes(key));
  if (!extra.length) return null;
  return `${where} has unexpected field(s): ${extra.join(", ")}. Expected: ${allowed.join(", ")}.`;
}

function requiredText(
  value: unknown,
  max: number,
  where: string,
): { ok: true; text: string } | { ok: false; error: string } {
  if (typeof value !== "string" || !value.trim()) {
    return { ok: false, error: `${where} is required.` };
  }
  const text = value.trim();
  if (text.length > max) {
    return { ok: false, error: `${where} is too long (max ${max} characters).` };
  }
  return { ok: true, text };
}

function optionalText(
  value: unknown,
  max: number,
  where: string,
): { ok: true; text?: string } | { ok: false; error: string } {
  if (value === undefined || value === null || value === "") return { ok: true };
  if (typeof value !== "string") return { ok: false, error: `${where} must be a string.` };
  const text = value.trim();
  if (!text) return { ok: true };
  if (text.length > max) {
    return { ok: false, error: `${where} is too long (max ${max} characters).` };
  }
  return { ok: true, text };
}

function questionId(raw: unknown, index: number): string {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(trimmed)) return trimmed;
  }
  return `q${index + 1}`;
}

export function parseClarificationForm(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, error: "ask_clarification expects an object with questions." };
  }
  const unknownRoot = unexpectedFields(raw, ROOT_FIELDS, "ask_clarification");
  if (unknownRoot) return { ok: false, error: unknownRoot };

  const introResult = optionalText(raw.intro, 400, "intro");
  if (!introResult.ok) return introResult;

  if (!Array.isArray(raw.questions)) {
    return { ok: false, error: "questions must be an array of 1 to 5 items." };
  }
  if (raw.questions.length < 1 || raw.questions.length > MAX_CLARIFICATION_QUESTIONS) {
    return {
      ok: false,
      error: `Ask between 1 and ${MAX_CLARIFICATION_QUESTIONS} questions.`,
    };
  }

  const questions: ClarificationQuestion[] = [];
  const seenIds = new Set<string>();

  for (let index = 0; index < raw.questions.length; index++) {
    const item = raw.questions[index];
    const where = `Question ${index + 1}`;
    if (!isRecord(item)) return { ok: false, error: `${where} must be an object.` };
    const unknownQuestion = unexpectedFields(item, QUESTION_FIELDS, where);
    if (unknownQuestion) return { ok: false, error: unknownQuestion };

    if (typeof item.kind !== "string" || !KINDS.includes(item.kind as ClarificationKind)) {
      return {
        ok: false,
        error: `${where} kind must be one of: ${KINDS.join(", ")}.`,
      };
    }
    const kind = item.kind as ClarificationKind;

    const label = requiredText(item.label, 200, `${where} label`);
    if (!label.ok) return label;
    const help = optionalText(item.help, 240, `${where} help`);
    if (!help.ok) return help;
    const placeholder = optionalText(item.placeholder, 80, `${where} placeholder`);
    if (!placeholder.ok) return placeholder;
    if (item.multiline !== undefined && typeof item.multiline !== "boolean") {
      return { ok: false, error: `${where} multiline must be a boolean.` };
    }

    const id = questionId(item.id, index);
    if (seenIds.has(id)) return { ok: false, error: `${where} reuses id "${id}".` };
    seenIds.add(id);

    const choice = kind === "single" || kind === "multiple";
    let options: ClarificationOption[] = [];
    if (item.options !== undefined && !Array.isArray(item.options)) {
      return { ok: false, error: `${where} options must be an array of strings.` };
    }
    if (choice) {
      const rawOptions = Array.isArray(item.options) ? item.options : [];
      const labels: string[] = [];
      for (const option of rawOptions) {
        if (typeof option !== "string" || !option.trim()) {
          return { ok: false, error: `${where} options must be non-empty strings.` };
        }
        const optionLabel = option.trim();
        if (optionLabel.length > 100) {
          return { ok: false, error: `${where} has an option longer than 100 characters.` };
        }
        if (OTHER_LABEL.test(optionLabel)) continue;
        if (labels.some((existing) => existing.toLowerCase() === optionLabel.toLowerCase())) {
          return { ok: false, error: `${where} repeats the option "${optionLabel}".` };
        }
        labels.push(optionLabel);
      }
      if (labels.length < 1) {
        return {
          ok: false,
          error: `${where} needs at least one option. Do not send Other; the form adds it.`,
        };
      }
      if (labels.length > MAX_CLARIFICATION_OPTIONS) {
        return {
          ok: false,
          error: `${where} has too many options (max ${MAX_CLARIFICATION_OPTIONS}).`,
        };
      }
      options = labels.map((optionLabel, optionIndex) => ({
        id: `${id}o${optionIndex + 1}`,
        label: optionLabel,
      }));
    } else if (Array.isArray(item.options) && item.options.length > 0) {
      return { ok: false, error: `${where} is a text question and cannot have options.` };
    }

    questions.push({
      id,
      kind,
      label: label.text,
      ...(help.text ? { help: help.text } : {}),
      ...(kind === "text" && placeholder.text ? { placeholder: placeholder.text } : {}),
      ...(kind === "text" && item.multiline ? { multiline: true } : {}),
      options,
    });
  }

  return {
    ok: true,
    form: { intro: introResult.text ?? "", questions },
  };
}

export function isClarificationForm(value: unknown): value is ClarificationForm {
  if (!isRecord(value) || !Array.isArray(value.questions)) return false;
  if (value.questions.length < 1 || value.questions.length > MAX_CLARIFICATION_QUESTIONS) {
    return false;
  }
  return value.questions.every((question) => {
    if (!isRecord(question)) return false;
    return (
      typeof question.id === "string" &&
      typeof question.label === "string" &&
      (question.kind === "single" || question.kind === "multiple" || question.kind === "text") &&
      Array.isArray(question.options)
    );
  });
}

export function formatClarificationPrompt(form: ClarificationForm): string {
  const lines = form.questions.map((question, index) => {
    if (question.kind === "text") return `${index + 1}. ${question.label}`;
    const options = question.options.map((option) => option.label).join(" | ");
    return `${index + 1}. ${question.label} [${options}]`;
  });
  return [form.intro.trim(), ...lines].filter(Boolean).join("\n");
}

export function clarificationAnswerText(
  question: ClarificationQuestion,
  answer: ClarificationAnswer,
): string {
  if (question.kind === "text") return answer.text.trim();
  const selected = question.options
    .filter((option) => answer.selectedOptionIds.includes(option.id))
    .map((option) => option.label);
  const other = answer.otherText.trim();
  if (other) selected.push(other);
  return selected.join(", ");
}

/** Plain-text transcript the model reads on the teacher's next turn. */
export function formatClarificationAnswers(
  form: ClarificationForm,
  answers: ClarificationAnswer[],
): string {
  const lines = form.questions.map((question) => {
    const answer = answers.find((item) => item.questionId === question.id);
    const value = answer ? clarificationAnswerText(question, answer) : "";
    return `- ${question.label}: ${value}`;
  });
  return `Clarification answers:\n${lines.join("\n")}`;
}

/** Prose the assistant wrote above the form, without the stored question transcript. */
export function clarificationVisibleReply(content: string, form: ClarificationForm): string {
  const transcript = formatClarificationPrompt(form);
  if (!transcript || content === transcript) return "";
  const suffix = `\n\n${transcript}`;
  if (content.endsWith(suffix)) return content.slice(0, -suffix.length).trim();
  return content;
}
