"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  VARIATION_PATTERNS,
  blankDimension,
  blankPattern,
  mapById,
  removeById,
  type TheoryOfVariation,
} from "@/lib/institutional";
import {
  AddEntryButton,
  EmptyNote,
  EntryCard,
  FormSelect,
  FormText,
  useOptionList,
} from "./form";

export function VariationEditor({
  value,
  onChange,
}: {
  value: TheoryOfVariation;
  onChange: (next: TheoryOfVariation) => void;
}) {
  const { t } = useTranslation();
  const baseId = useId();
  const patternOptions = useOptionList("variationPattern", VARIATION_PATTERNS);
  const placeholder = t("institutional.selectPlaceholder");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FormText
          label={t("institutional.variation.learningObject")}
          hint={t("institutional.variation.learningObjectHint")}
          placeholder={t("institutional.variation.learningObjectPlaceholder")}
          value={value.learningObject}
          onChange={(event) => onChange({ ...value, learningObject: event.target.value })}
        />
        <FormText
          label={t("institutional.variation.criticalAspect")}
          hint={t("institutional.variation.criticalAspectHint")}
          placeholder={t("institutional.variation.criticalAspectPlaceholder")}
          value={value.criticalAspect}
          onChange={(event) => onChange({ ...value, criticalAspect: event.target.value })}
        />
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-xs font-medium text-slate-700">
            {t("institutional.variation.patternsTitle")}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {t("institutional.variation.patternsHint")}
          </p>
        </div>
        {value.patterns.length === 0 ? (
          <EmptyNote>{t("institutional.variation.emptyPatterns")}</EmptyNote>
        ) : (
          <div className="space-y-2">
            {value.patterns.map((entry, index) => (
              <EntryCard
                key={entry.id}
                title={t("institutional.variation.patternLabel", { n: index + 1 })}
                removeLabel={t("institutional.removeEntry", {
                  label: t("institutional.variation.patternLabel", { n: index + 1 }),
                })}
                onRemove={() =>
                  onChange({ ...value, patterns: removeById(value.patterns, entry.id) })
                }
              >
                <FormSelect
                  label={t("institutional.variation.patternsTitle")}
                  value={entry.pattern}
                  placeholder={placeholder}
                  options={patternOptions}
                  onValueChange={(pattern) =>
                    onChange({
                      ...value,
                      patterns: mapById(value.patterns, entry.id, (item) => ({
                        ...item,
                        pattern: pattern as typeof item.pattern,
                      })),
                    })
                  }
                />
              </EntryCard>
            ))}
          </div>
        )}
        <AddEntryButton
          label={t("institutional.variation.addPattern")}
          onClick={() => onChange({ ...value, patterns: [...value.patterns, blankPattern()] })}
        />
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-xs font-medium text-slate-700">
            {t("institutional.variation.dimensionsTitle")}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {t("institutional.variation.dimensionsHint")}
          </p>
        </div>
        {value.dimensions.length === 0 ? (
          <EmptyNote>{t("institutional.variation.emptyDimensions")}</EmptyNote>
        ) : (
          <div className="space-y-2">
            {value.dimensions.map((entry, index) => (
              <EntryCard
                key={entry.id}
                title={t("institutional.variation.dimensionLabel", { n: index + 1 })}
                removeLabel={t("institutional.removeEntry", {
                  label: t("institutional.variation.dimensionLabel", { n: index + 1 }),
                })}
                onRemove={() =>
                  onChange({ ...value, dimensions: removeById(value.dimensions, entry.id) })
                }
              >
                <FormText
                  label={t("institutional.variation.whatVaries")}
                  placeholder={t("institutional.variation.whatVariesPlaceholder")}
                  value={entry.whatVaries}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      dimensions: mapById(value.dimensions, entry.id, (item) => ({
                        ...item,
                        whatVaries: event.target.value,
                      })),
                    })
                  }
                />
                <FormText
                  label={t("institutional.variation.invariant")}
                  placeholder={t("institutional.variation.invariantPlaceholder")}
                  value={entry.invariant}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      dimensions: mapById(value.dimensions, entry.id, (item) => ({
                        ...item,
                        invariant: event.target.value,
                      })),
                    })
                  }
                />
                <FormText
                  label={t("institutional.variation.relevance")}
                  placeholder={t("institutional.variation.relevancePlaceholder")}
                  value={entry.relevance}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      dimensions: mapById(value.dimensions, entry.id, (item) => ({
                        ...item,
                        relevance: event.target.value,
                      })),
                    })
                  }
                />
              </EntryCard>
            ))}
          </div>
        )}
        <AddEntryButton
          label={t("institutional.variation.addDimension")}
          onClick={() =>
            onChange({ ...value, dimensions: [...value.dimensions, blankDimension()] })
          }
        />
      </div>

      <FormText
        key={`${baseId}-discernment`}
        label={t("institutional.variation.expectedDiscernment")}
        hint={t("institutional.variation.expectedDiscernmentHint")}
        placeholder={t("institutional.variation.expectedDiscernmentPlaceholder")}
        value={value.expectedDiscernment}
        onChange={(event) => onChange({ ...value, expectedDiscernment: event.target.value })}
      />
    </div>
  );
}
