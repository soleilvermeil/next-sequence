"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { Label } from "@/components/atoms/Label";
import { Modal } from "@/components/molecules/Modal";

export function DocumentModal({
  open,
  rowLabel,
  title,
  content,
  onTitleChange,
  onContentChange,
  onClose,
  onDelete,
}: {
  open: boolean;
  rowLabel: string;
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onClose: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal
      open={open}
      title={t("documents.editorTitle")}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="danger" className="mr-auto" onClick={onDelete}>
            {t("documents.delete")}
          </Button>
          <Button variant="outline" onClick={onClose}>
            {t("documents.close")}
          </Button>
        </>
      }
    >
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
        {rowLabel}
      </p>
      <div className="flex flex-col gap-3">
        <div>
          <Label htmlFor="document-title">{t("documents.titleLabel")}</Label>
          <input
            id="document-title"
            autoFocus
            value={title}
            placeholder={t("documents.titlePlaceholder")}
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>
        <div>
          <Label htmlFor="document-content">{t("documents.contentLabel")}</Label>
          <textarea
            id="document-content"
            value={content}
            rows={12}
            placeholder={t("documents.contentPlaceholder")}
            onChange={(event) => onContentChange(event.target.value)}
            className="mt-1.5 min-h-64 w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
          <p className="mt-1.5 text-xs text-slate-500">{t("documents.plainText")}</p>
        </div>
      </div>
    </Modal>
  );
}
