"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  FRAMEWORK_KEYS,
  normalizeInstitutional,
  type FrameworkKey,
  type InstitutionalAnalysis,
} from "@/lib/institutional";
import { CommunicativeEditor } from "./CommunicativeEditor";
import { MetacognitionEditor } from "./MetacognitionEditor";
import { MisunderstandingEditor } from "./MisunderstandingEditor";
import { SemioticEditor } from "./SemioticEditor";
import { VariationEditor } from "./VariationEditor";
import { ModuleFrame } from "./form";

export function InstitutionalPanel({
  analysis,
  openKeys,
  onChange,
  onClose,
}: {
  analysis: InstitutionalAnalysis | undefined;
  openKeys: readonly FrameworkKey[];
  onChange: (next: InstitutionalAnalysis) => void;
  onClose: (key: FrameworkKey) => void;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const value = normalizeInstitutional(analysis);
  const ordered = FRAMEWORK_KEYS.filter((key) => openKeys.includes(key));
  const signature = ordered.join("|");

  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [signature]);

  if (ordered.length === 0) return null;

  return (
    <div
      ref={ref}
      className="sticky left-0 w-[min(48rem,100cqi)] space-y-3 px-2 py-3 sm:px-3"
    >
      <p className="text-xs leading-relaxed text-slate-500">{t("institutional.banner")}</p>
      {ordered.map((key) => {
        const author = t(`institutional.${key}.author`);
        const frameProps = {
          framework: key,
          title: t(`institutional.${key}.title`),
          author: author.trim() ? author : undefined,
          question: t(`institutional.${key}.question`),
          intro: t(`institutional.${key}.intro`),
          collapseLabel: t("institutional.collapse"),
          onCollapse: () => onClose(key),
        };
        if (key === "variation") {
          return (
            <ModuleFrame key={key} {...frameProps}>
              <VariationEditor
                value={value.variation}
                onChange={(variation) => onChange({ ...value, variation })}
              />
            </ModuleFrame>
          );
        }
        if (key === "semiotic") {
          return (
            <ModuleFrame key={key} {...frameProps}>
              <SemioticEditor
                value={value.semiotic}
                onChange={(semiotic) => onChange({ ...value, semiotic })}
              />
            </ModuleFrame>
          );
        }
        if (key === "communicative") {
          return (
            <ModuleFrame key={key} {...frameProps}>
              <CommunicativeEditor
                value={value.communicative}
                onChange={(communicative) => onChange({ ...value, communicative })}
              />
            </ModuleFrame>
          );
        }
        if (key === "misunderstandings") {
          return (
            <ModuleFrame key={key} {...frameProps}>
              <MisunderstandingEditor
                value={value.misunderstandings}
                onChange={(misunderstandings) => onChange({ ...value, misunderstandings })}
              />
            </ModuleFrame>
          );
        }
        return (
          <ModuleFrame key={key} {...frameProps}>
            <MetacognitionEditor
              value={value.metacognition}
              onChange={(metacognition) => onChange({ ...value, metacognition })}
            />
          </ModuleFrame>
        );
      })}
    </div>
  );
}
