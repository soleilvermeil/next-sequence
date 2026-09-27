"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { Modal, ModalCancelButton } from "@/components/molecules/Modal";
import type { ConfigSwitchImpact } from "@/lib/types";
import { configLabel, localizeColumn, getActiveLocale } from "@/lib/i18n";

export function ConfigSwitchModal({
  impact,
  onConfirm,
  onCancel,
}: {
  impact: ConfigSwitchImpact | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const locale = getActiveLocale();
  if (!impact) return null;

  const toLabel = configLabel(impact.toId, locale);
  const fromLabel = configLabel(impact.fromId, locale);

  return (
    <Modal
      open={Boolean(impact)}
      title={t("configSwitch.title")}
      onClose={onCancel}
      footer={
        <>
          <ModalCancelButton onClick={onCancel} />
          <Button variant="primary" onClick={onConfirm}>
            {t("configSwitch.continueTo", { label: toLabel })}
          </Button>
        </>
      }
    >
      <p className="mb-3 leading-relaxed">
        {t("configSwitch.body", { from: fromLabel, to: toLabel })}
      </p>
      <ul className="space-y-2 rounded-md border border-amber-200 bg-amber-50/80 px-3 py-2.5">
        {impact.droppedWithData.map((item) => (
          <li key={item.key} className="text-amber-950">
            <span className="font-medium">
              {localizeColumn(item.key, locale).label}
            </span>
            <span className="text-amber-800/80">
              {" "}
              {t("configSwitch.dataHidden", { count: item.nonEmptyCount })}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
