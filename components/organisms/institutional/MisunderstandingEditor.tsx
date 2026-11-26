"use client";

import { useTranslation } from "react-i18next";
import {
  INTELLECTUAL_ACTIVITIES,
  MISUNDERSTANDING_TYPES,
  blankMisunderstanding,
  mapById,
  removeById,
  type AnticipatedMisunderstanding,
} from "@/lib/institutional";
import {
  AddEntryButton,
  EmptyNote,
  EntryCard,
  FormSelect,
  FormText,
  useOptionList,
} from "./form";

export function MisunderstandingEditor({
  value,
  onChange,
}: {
  value: AnticipatedMisunderstanding[];
  onChange: (next: AnticipatedMisunderstanding[]) => void;
}) {
  const { t } = useTranslation();
  const types = useOptionList("misunderstandingType", MISUNDERSTANDING_TYPES);
  const activities = useOptionList("intellectualActivity", INTELLECTUAL_ACTIVITIES);
  const placeholder = t("institutional.selectPlaceholder");

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <EmptyNote>{t("institutional.misunderstandings.emptyList")}</EmptyNote>
      ) : (
        <div className="space-y-2">
          {value.map((entry, index) => {
            const label = t("institutional.misunderstandings.entryLabel", { n: index + 1 });
            return (
              <EntryCard
                key={entry.id}
                title={label}
                removeLabel={t("institutional.removeEntry", { label })}
                onRemove={() => onChange(removeById(value, entry.id))}
              >
                <FormText
                  label={t("institutional.misunderstandings.description")}
                  placeholder={t("institutional.misunderstandings.descriptionPlaceholder")}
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
                <div className="grid gap-3 md:grid-cols-2">
                  <FormSelect
                    label={t("institutional.misunderstandings.type")}
                    value={entry.type}
                    placeholder={placeholder}
                    options={types}
                    onValueChange={(type) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          type: type as typeof item.type,
                        })),
                      )
                    }
                  />
                  <FormSelect
                    label={t("institutional.misunderstandings.expectedActivity")}
                    value={entry.expectedIntellectualActivity}
                    placeholder={placeholder}
                    options={activities}
                    onValueChange={(expectedIntellectualActivity) =>
                      onChange(
                        mapById(value, entry.id, (item) => ({
                          ...item,
                          expectedIntellectualActivity:
                            expectedIntellectualActivity as typeof item.expectedIntellectualActivity,
                        })),
                      )
                    }
                  />
                </div>
                <FormText
                  label={t("institutional.misunderstandings.primaryToSecondary")}
                  hint={t("institutional.misunderstandings.primaryToSecondaryHint")}
                  placeholder={t("institutional.misunderstandings.primaryToSecondaryPlaceholder")}
                  value={entry.primaryToSecondary}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        primaryToSecondary: event.target.value,
                      })),
                    )
                  }
                />
                <FormText
                  label={t("institutional.misunderstandings.scaffolding")}
                  placeholder={t("institutional.misunderstandings.scaffoldingPlaceholder")}
                  value={entry.scaffoldingStrategy}
                  onChange={(event) =>
                    onChange(
                      mapById(value, entry.id, (item) => ({
                        ...item,
                        scaffoldingStrategy: event.target.value,
                      })),
                    )
                  }
                />
                <FormText
                  label={t("institutional.misunderstandings.evidence")}
                  hint={t("institutional.misunderstandings.evidenceHint")}
                  placeholder={t("institutional.misunderstandings.evidencePlaceholder")}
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
        label={t("institutional.misunderstandings.addEntry")}
        onClick={() => onChange([...value, blankMisunderstanding()])}
      />
    </div>
  );
}
