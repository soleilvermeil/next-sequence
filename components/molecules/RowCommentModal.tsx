"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { Modal, ModalCancelButton } from "@/components/molecules/Modal";

export function RowCommentModal({
  open,
  rowLabel,
  comment,
  onClose,
  onDelete,
  onAskSolve,
}: {
  open: boolean;
  rowLabel: string;
  comment: string;
  onClose: () => void;
  onDelete: () => void;
  onAskSolve: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal
      open={open}
      title={t("comment.title")}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <ModalCancelButton onClick={onClose} />
          <Button variant="danger" onClick={onDelete}>
            {t("comment.delete")}
          </Button>
          <Button variant="primary" onClick={onAskSolve}>
            {t("comment.askSolve")}
          </Button>
        </>
      }
    >
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        {rowLabel}
      </p>
      <p className="whitespace-pre-wrap leading-relaxed text-slate-700">{comment}</p>
    </Modal>
  );
}
