"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  REGISTERS,
  TRANSFORMATION_TYPES,
  blankTransformation,
  mapById,
  removeById,
  type SemioticTransformation,
} from "@/lib/institutional";
import {
  AddEntryButton,
  EmptyNote,
  EntryCard,
  FormSelect,
  FormText,
  Guidance,
  RadioGroup,
  useOptionList,
} from "./form";

export function SemioticEditor({
  value,
  onChange,
}: {
  value: SemioticTransformation[];
  onChange: (next: SemioticTransformation[]) => void;
}) {
  const { t } = useTranslation();
  const baseId = useId();
  const registers = useOptionList("register", REGISTERS);
  const types = useOptionList("transformationType", TRANSFORMATION_TYPES);
  const placeholder = t("institutional.selectPlaceholder");
  const clearLabel = t("institutional.clearChoice");

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-slate-500">{t("institutional.semiotic.typeHint")}</p>
      {value.length === 0 ? (
        <EmptyNote>{t("institutional.semiotic.emptyList")}</EmptyNote>
      ) : (
        <div className="space-y-2">
          {value.map((entry, index) => {
            const mismatch =
              entry.transformationType === "treatment" &&
              entry.sourceRegister &&
              entry.targetRegister &&
              entry.sourceRegister !== entry.targetRegister
                ? t("institutional.semiotic.treatmentMismatch")
                : entry.transformationType === "conversion" &&
                    entry.sourceRegister &&
                    entry.targetRegister &&
                    entry.sourceRegister === entry.targetRegister
                  ? t("institutional.semiotic.conversionMismatch")
                  : null;
            const label = t("institutional.semiotic.transformationLabel", { n: index + 1 });
            return (
              <EntryCard
                key={entry.id}
                title={label}
                removeLabel={t("institutional.removeEntry", { label })}
                onRemove={() => onChange(removeById(value, entry.id))}
              >
                <div className="grid gap-3 md:grid-cols-2">
                  <FormSelect
                    label={t("institutional.semiotic.sourceRegister")}
                    value={entry.sourceRegister}
                    placeholder={placeholder}
                    options={registers}
                    onValueChange={(sourceRegister) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          sourceRegister: sourceRegister as typeof item.sourceRegister,
                        })),
                      )
                    }
                  />
                  <FormSelect
                    label={t("institutional.semiotic.targetRegister")}
                    value={entry.targetRegister}
                    placeholder={placeholder}
                    options={registers}
                    onValueChange={(targetRegister) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          targetRegister: targetRegister as typeof item.targetRegister,
                        })),
                      )
                    }
                  />
                </div>
                <RadioGroup
                  label={t("institutional.semiotic.transformationType")}
                  name={`${baseId}-${entry.id}-type`}
                  value={entry.transformationType}
                  options={types}
                  clearLabel={clearLabel}
                  onChange={(transformationType) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        transformationType: transformationType as typeof item.transformationType,
                      })),
                    )
                  }
                />
                {mismatch ? <Guidance>{mismatch}</Guidance> : null}
                <FormText
                  label={t("institutional.semiotic.description")}
                  placeholder={t("institutional.semiotic.descriptionPlaceholder")}
                  value={entry.description}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        description: event.target.value,
                      })),
                    )
                  }
                />
                <FormText
                  label={t("institutional.semiotic.potentialDifficulties")}
                  placeholder={t("institutional.semiotic.potentialDifficultiesPlaceholder")}
                  value={entry.potentialDifficulties}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        potentialDifficulties: event.target.value,
                      })),
                    )
                  }
                />
                <FormText
                  label={t("institutional.semiotic.expectedOutcome")}
                  placeholder={t("institutional.semiotic.expectedOutcomePlaceholder")}
                  value={entry.expectedOutcome}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        expectedOutcome: event.target.value,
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
        label={t("institutional.semiotic.addTransformation")}
        onClick={() => onChange([...value, blankTransformation()])}
      />
    </div>
  );
}
