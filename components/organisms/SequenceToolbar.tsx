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
  SparklesIcon,
  TimelineIcon,
} from "@/components/atoms/icons";
import { PdfExportMenu } from "@/components/molecules/PdfExportMenu";
import { listLocalizedConfigs } from "@/lib/i18n";
import type { PdfExportOptions } from "@/lib/pdf";
import type { ConfigId } from "@/lib/types";

export function SequenceToolbar({
  title,
  configId,
  titlePending = false,
  previousTitle,
  onTitleChange,
  onConfigChange,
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
  onPlay: () => void;
  onOpenAi: () => void;
  onExport: () => void;
  onExportPdf: (options: PdfExportOptions) => Promise<void>;
  onExportTimeline: () => void;
  onImportFile: (file: File) => void;
}) {
  const { t, i18n } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const configs = listLocalizedConfigs(
    i18n.language === "fr" ? "fr" : "en",
  );

  return (
    <div className="relative z-30 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4">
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
          <div className="flex w-full flex-col gap-1 sm:w-52">
            <Label htmlFor="table-config">{t("toolbar.tableConfig")}</Label>
            <Select
              id="table-config"
              value={configId}
              onChange={(e) => onConfigChange(e.target.value)}
              options={configs.map((c) => ({ value: c.id, label: c.label }))}
              className="border-slate-200 bg-white px-2.5 py-2"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <UploadIcon className="h-3.5 w-3.5" />
            {t("toolbar.importXlsx")}
          </Button>
          <Button variant="outline" onClick={onExport}>
            <DownloadIcon className="h-3.5 w-3.5" />
            {t("toolbar.exportXlsx")}
          </Button>
          <PdfExportMenu configId={configId} onExport={onExportPdf} />
          <Button variant="outline" onClick={onExportTimeline}>
            <TimelineIcon className="h-3.5 w-3.5" />
            {t("toolbar.exportTimeline")}
          </Button>
          <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
          <Button variant="primary" onClick={onOpenAi}>
            <SparklesIcon className="h-3.5 w-3.5" />
            {t("toolbar.aiAssistant")}
          </Button>
          <Button variant="outline" className="sm:ml-auto" onClick={onPlay}>
            <PlayIcon className="h-3.5 w-3.5" />
            {t("toolbar.play")}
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
    </div>
  );
}
