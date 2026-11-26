"use client";

import { useTranslation } from "react-i18next";
import {
  frameworkEntryCount,
  frameworkNotesOnly,
  frameworkPreview,
  isFrameworkEmpty,
  type FrameworkKey,
  type InstitutionalAnalysis,
} from "@/lib/institutional";

export function FrameworkSummaryCell({
  framework,
  analysis,
  open,
  changed,
  readOnly,
  onToggle,
}: {
  framework: FrameworkKey;
  analysis: InstitutionalAnalysis | undefined;
  open: boolean;
  changed: boolean;
  readOnly: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const empty = isFrameworkEmpty(analysis, framework);
  const count = frameworkEntryCount(analysis, framework);
  const notesOnly = frameworkNotesOnly(analysis, framework);
  const preview = frameworkPreview(analysis, framework);
  const moduleLabel = t(`columns.${framework}.label`);
  const question = t(`institutional.${framework}.question`);

  let status = t("institutional.empty");
  if (notesOnly) status = t("institutional.notes");
  else if (!empty && framework === "variation") {
    const patterns = analysis?.variation.patterns.length ?? 0;
    const dimensions = analysis?.variation.dimensions.length ?? 0;
    const parts: string[] = [];
    if (dimensions > 0) {
      parts.push(
        t(
          dimensions === 1
            ? "institutional.variation.dimensions_one"
            : "institutional.variation.dimensions_other",
          { count: dimensions },
        ),
      );
    }
    if (patterns > 0) {
      parts.push(
        t(
          patterns === 1
            ? "institutional.variation.patterns_one"
            : "institutional.variation.patterns_other",
          { count: patterns },
        ),
      );
    }
    if (parts.length > 0) status = parts.join(" · ");
  } else if (!empty) {
    status = t(count === 1 ? "institutional.entries_one" : "institutional.entries_other", {
      count,
    });
  }

  const ariaLabel = t(open ? "institutional.collapseModule" : "institutional.openModule", {
    module: moduleLabel,
    status,
  });

  const className = [
    "flex w-full min-h-11 flex-col items-start gap-0.5 rounded-md border px-2 py-1.5 text-left",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/30",
    open
      ? "border-teal-700/40 bg-teal-50/80"
      : changed
        ? "border-teal-600/30 bg-teal-50/50 hover:border-teal-700/40"
        : "border-transparent hover:border-slate-200 hover:bg-white",
  ].join(" ");

  const body = (
    <>
      <span
        className={[
          "text-[11px] font-medium uppercase tracking-wide",
          empty ? "text-slate-400" : "text-teal-900",
        ].join(" ")}
      >
        {status}
      </span>
      {preview ? (
        <span className="line-clamp-2 text-xs leading-snug text-slate-700">{preview}</span>
      ) : null}
    </>
  );

  if (readOnly) {
    return (
      <div className="px-2 py-1.5 opacity-80" title={question}>
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      data-framework-summary={framework}
      aria-expanded={open}
      aria-label={ariaLabel}
      title={question}
      className={className}
      onClick={onToggle}
    >
      {body}
    </button>
  );
}
