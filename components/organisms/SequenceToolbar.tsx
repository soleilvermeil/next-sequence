"use client";

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import { Label } from "@/components/atoms/Label";
import {
  DownloadIcon,
  UploadIcon,
  PlayIcon,
  PlusIcon,
  PdfIcon,
  SparklesIcon,
  TimelineIcon,
} from "@/components/atoms/icons";
import { LanguageSwitch } from "@/components/molecules/LanguageSwitch";
import { listLocalizedConfigs } from "@/lib/i18n";
import type { ConfigId } from "@/lib/types";

export function SequenceToolbar({
  title,
  configId,
  titlePending = false,
  previousTitle,
  onTitleChange,
  onConfigChange,
  onAddRow,
  onPlay,
  onOpenAi,
  onExport,
  onExportPdf,
  onExportTimeline,
  onImportFile,
}: {
  title: string;
  configId: ConfigId;
  titlePending?: boolean;
  previousTitle?: string;
  onTitleChange: (title: string) => void;
  onConfigChange: (id: ConfigId) => void;
  onAddRow: () => void;
  onPlay: () => void;
  onOpenAi: () => void;
  onExport: () => void;
  onExportPdf: () => void;
  onExportTimeline: () => void;
  onImportFile: (file: File) => void;
}) {
  const { t, i18n } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const configs = listLocalizedConfigs(
    i18n.language === "fr" ? "fr" : "en",
  );

  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <Label htmlFor="lesson-title">{t("toolbar.lessonTitle")}</Label>
          {titlePending && previousTitle !== undefined && previousTitle !== title && (
            <p className="text-sm text-red-600 line-through decoration-red-500/80">
              {previousTitle || t("common.emDash")}
            </p>
          )}
          <Input
            id="lesson-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className={[
              "border-slate-200 bg-white px-3 py-2 text-lg font-semibold tracking-tight",
              titlePending
                ? "border-teal-600/40 bg-teal-50/50 text-teal-900"
                : "text-slate-900",
            ].join(" ")}
            placeholder={t("toolbar.lessonTitlePlaceholder")}
          />
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end lg:w-auto">
          <div className="flex w-full flex-col gap-1 sm:w-56">
            <Label htmlFor="table-config">{t("toolbar.tableConfig")}</Label>
            <Select
              id="table-config"
              value={configId}
              onChange={(e) => onConfigChange(e.target.value)}
              options={configs.map((c) => ({ value: c.id, label: c.label }))}
              className="border-slate-200 bg-white px-2.5 py-2"
            />
          </div>
          <LanguageSwitch />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={onPlay}>
          <PlayIcon className="h-3.5 w-3.5" />
          {t("toolbar.play")}
        </Button>
        <Button variant="outline" onClick={onOpenAi}>
          <SparklesIcon className="h-3.5 w-3.5" />
          {t("toolbar.aiAssistant")}
        </Button>
        <Button variant="outline" onClick={onAddRow}>
          <PlusIcon className="h-3.5 w-3.5" />
          {t("toolbar.addRow")}
        </Button>
        <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
        <Button variant="outline" onClick={onExport}>
          <DownloadIcon className="h-3.5 w-3.5" />
          {t("toolbar.exportXlsx")}
        </Button>
        <Button variant="outline" onClick={onExportPdf}>
          <PdfIcon className="h-3.5 w-3.5" />
          {t("toolbar.exportPdf")}
        </Button>
        <Button variant="outline" onClick={onExportTimeline}>
          <TimelineIcon className="h-3.5 w-3.5" />
          {t("toolbar.exportTimeline")}
        </Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <UploadIcon className="h-3.5 w-3.5" />
          {t("toolbar.importXlsx")}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportFile(file);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
