"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { Modal, ModalCancelButton } from "@/components/molecules/Modal";
import { Select } from "@/components/atoms/Select";
import { Label } from "@/components/atoms/Label";
import type { PlayModeOption } from "@/lib/types";

export function PlayStartModal({
  open,
  hasTiming,
  onClose,
  onStart,
}: {
  open: boolean;
  hasTiming: boolean;
  onClose: () => void;
  onStart: (mode: PlayModeOption) => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<PlayModeOption>("now");

  useEffect(() => {
    if (open) setMode(hasTiming ? "sync" : "now");
  }, [open, hasTiming]);

  return (
    <Modal
      open={open}
      title={t("playStart.title")}
      onClose={onClose}
      footer={
        <>
          <ModalCancelButton onClick={onClose} />
          <Button variant="primary" onClick={() => onStart(mode)}>
            {t("playStart.start")}
          </Button>
        </>
      }
    >
      <p className="mb-4 leading-relaxed text-slate-600">
        {t("playStart.intro", {
          syncHint: hasTiming ? t("playStart.syncHint") : "",
        })}
      </p>
      {hasTiming ? (
        <div className="space-y-1.5">
          <Label htmlFor="play-mode">{t("playStart.timing")}</Label>
          <Select
            id="play-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as PlayModeOption)}
            options={[
              {
                value: "sync",
                label: t("playStart.syncOption"),
              },
              {
                value: "now",
                label: t("playStart.nowOption"),
              },
            ]}
          />
          <p className="pt-1 text-xs text-slate-500">{t("playStart.syncHelp")}</p>
        </div>
      ) : (
        <p className="text-sm text-slate-600">{t("playStart.noTiming")}</p>
      )}
    </Modal>
  );
}
