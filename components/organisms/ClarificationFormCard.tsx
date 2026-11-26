"use client";

import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import {
  clarificationAnswerText,
  type ClarificationAnswer,
  type ClarificationForm,
  type ClarificationQuestion,
  type ClarificationResponse,
} from "@/lib/clarification";

type Draft = {
  choice: string;
  choices: string[];
  otherText: string;
};

function emptyDraft(): Draft {
  return { choice: "", choices: [], otherText: "" };
}

function answerFor(question: ClarificationQuestion, draft: Draft): ClarificationAnswer | null {
  const otherText = draft.otherText.trim();
  if (question.kind === "single") {
    if (otherText) {
      return { questionId: question.id, selectedOptionIds: [], otherText, text: "" };
    }
    if (!draft.choice) return null;
    return {
      questionId: question.id,
      selectedOptionIds: [draft.choice],
      otherText: "",
      text: "",
    };
  }
  if (!draft.choices.length && !otherText) return null;
  return {
    questionId: question.id,
    selectedOptionIds: draft.choices,
    otherText,
    text: "",
  };
}

const fieldClass =
  "w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:opacity-60";

export function ClarificationFormCard({
  form,
  response,
  disabled,
  onSubmit,
}: {
  form: ClarificationForm;
  response?: ClarificationResponse;
  disabled: boolean;
  onSubmit: (answers: ClarificationAnswer[]) => void;
}) {
  const { t } = useTranslation();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [invalidIds, setInvalidIds] = useState<string[]>([]);

  const patch = (questionId: string, next: Partial<Draft>) => {
    setDrafts((current) => ({
      ...current,
      [questionId]: { ...(current[questionId] ?? emptyDraft()), ...next },
    }));
    setInvalidIds((current) => current.filter((id) => id !== questionId));
  };

  if (response) {
    return (
      <div className="space-y-2.5">
        {form.intro ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{form.intro}</p>
        ) : null}
        <ul className="space-y-2">
          {form.questions.map((question) => {
            const answer = response.answers?.find((item) => item.questionId === question.id);
            const value =
              response.status === "answered" && answer
                ? clarificationAnswerText(question, answer)
                : "";
            return (
              <li key={question.id}>
                <p className="text-xs font-medium text-slate-700">{question.label}</p>
                <p
                  className={[
                    "mt-0.5 text-sm leading-relaxed",
                    value ? "text-slate-800" : "text-slate-400 italic",
                  ].join(" ")}
                >
                  {value || t("ai.formDismissed")}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (disabled) return;
    const answers: ClarificationAnswer[] = [];
    const missing: string[] = [];
    for (const question of form.questions) {
      const answer = answerFor(question, drafts[question.id] ?? emptyDraft());
      if (!answer) missing.push(question.id);
      else answers.push(answer);
    }
    setInvalidIds(missing);
    if (missing.length) return;
    onSubmit(answers);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="whitespace-pre-wrap text-sm leading-relaxed">
        {form.intro.trim() || t("ai.formFallback")}
      </p>
      {form.questions.map((question) => {
        const draft = drafts[question.id] ?? emptyDraft();
        const invalid = invalidIds.includes(question.id);
        return (
          <fieldset
            key={question.id}
            aria-invalid={invalid || undefined}
            className={[
              "space-y-1.5 rounded-md border bg-white px-2.5 py-2",
              invalid ? "border-red-300" : "border-slate-200",
            ].join(" ")}
          >
            <legend className="px-1 text-xs font-semibold text-slate-800">
              {question.label}
            </legend>
            {question.help ? (
              <p className="text-[11px] leading-relaxed text-slate-500">{question.help}</p>
            ) : null}
            <div className="space-y-1">
              {question.options.map((option) => {
                const selected =
                  question.kind === "single"
                    ? draft.choice === option.id
                    : draft.choices.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className="flex items-start gap-2 text-sm leading-snug text-slate-800"
                  >
                    <input
                      type={question.kind === "single" ? "radio" : "checkbox"}
                      name={question.id}
                      checked={selected}
                      disabled={disabled}
                      onChange={() => {
                        if (question.kind === "single") {
                          patch(question.id, { choice: option.id, otherText: "" });
                        } else {
                          const choices = selected
                            ? draft.choices.filter((id) => id !== option.id)
                            : [...draft.choices, option.id];
                          patch(question.id, { choices });
                        }
                      }}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-teal-800"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">{t("ai.formOther")}</span>
              <input
                type="text"
                value={draft.otherText}
                disabled={disabled}
                placeholder={t("ai.formOtherPlaceholder")}
                onChange={(event) => {
                  const otherText = event.target.value;
                  patch(question.id, {
                    otherText,
                    ...(question.kind === "single" && otherText.trim() ? { choice: "" } : {}),
                  });
                }}
                className={fieldClass}
              />
            </label>
          </fieldset>
        );
      })}
      {invalidIds.length > 0 && (
        <p role="alert" className="text-xs text-red-700">
          {t("ai.formRequired")}
        </p>
      )}
      <Button type="submit" variant="primary" size="sm" disabled={disabled}>
        {t("ai.formSubmit")}
      </Button>
      <p className="text-[11px] leading-relaxed text-slate-500">{t("ai.formOrType")}</p>
    </form>
  );
}
