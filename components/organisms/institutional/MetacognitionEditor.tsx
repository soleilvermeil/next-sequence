"use client";

import { useTranslation } from "react-i18next";
import {
  METACOGNITIVE_PHASES,
  REFLECTION_FOCI,
  STUDENT_ACTIONS,
  blankMetacognition,
  mapById,
  removeById,
  type MetacognitiveEpisode,
} from "@/lib/institutional";
import {
  AddEntryButton,
  EmptyNote,
  EntryCard,
  FormSelect,
  FormText,
  useOptionList,
} from "./form";

export function MetacognitionEditor({
  value,
  onChange,
}: {
  value: MetacognitiveEpisode[];
  onChange: (next: MetacognitiveEpisode[]) => void;
}) {
  const { t } = useTranslation();
  const phases = useOptionList("phase", METACOGNITIVE_PHASES);
  const foci = useOptionList("reflectionFocus", REFLECTION_FOCI);
  const actions = useOptionList("studentAction", STUDENT_ACTIONS);
  const placeholder = t("institutional.selectPlaceholder");

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <EmptyNote>{t("institutional.metacognition.emptyList")}</EmptyNote>
      ) : (
        <div className="space-y-2">
          {value.map((entry, index) => {
            const label = t("institutional.metacognition.episodeLabel", { n: index + 1 });
            return (
              <EntryCard
                key={entry.id}
                title={label}
                removeLabel={t("institutional.removeEntry", { label })}
                onRemove={() => onChange(removeById(value, entry.id))}
              >
                <div className="grid gap-3 md:grid-cols-2">
                  <FormSelect
                    label={t("institutional.metacognition.phase")}
                    value={entry.phase}
                    placeholder={placeholder}
                    options={phases}
                    onValueChange={(phase) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          phase: phase as typeof item.phase,
                        })),
                      )
                    }
                  />
                  <FormSelect
                    label={t("institutional.metacognition.reflectionFocus")}
                    value={entry.reflectionFocus}
                    placeholder={placeholder}
                    options={foci}
                    onValueChange={(reflectionFocus) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          reflectionFocus: reflectionFocus as typeof item.reflectionFocus,
                        })),
                      )
                    }
                  />
                </div>
                <FormText
                  label={t("institutional.metacognition.prompt")}
                  placeholder={t("institutional.metacognition.promptPlaceholder")}
                  value={entry.prompt}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        prompt: event.target.value,
                      })),
                    )
                  }
                />
                <FormSelect
                  label={t("institutional.metacognition.expectedAction")}
                  value={entry.expectedStudentAction}
                  placeholder={placeholder}
                  options={actions}
                  onValueChange={(expectedStudentAction) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        expectedStudentAction:
                          expectedStudentAction as typeof item.expectedStudentAction,
                      })),
                    )
                  }
                />
                <FormText
                  label={t("institutional.metacognition.evidence")}
                  placeholder={t("institutional.metacognition.evidencePlaceholder")}
                  value={entry.evidence}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        evidence: event.target.value,
                      })),
                    )
                  }
                />
              </EntryCard>
            );
          })}
        </div>
      )}
      <AddEntryButton
        label={t("institutional.metacognition.addEpisode")}
        onClick={() => onChange([...value, blankMetacognition()])}
      />
    </div>
  );
}
