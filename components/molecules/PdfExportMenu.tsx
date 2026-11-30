"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { ChevronDownIcon, PdfIcon } from "@/components/atoms/icons";
import { Select } from "@/components/atoms/Select";
import { getConfig } from "@/lib/configs";
import { isFrameworkKey } from "@/lib/institutional";
import type { PdfExportOptions, PdfPageOrientation } from "@/lib/pdf";
import type { ConfigId, FieldKey } from "@/lib/types";

const PDF_COLUMN_PRESETS = ["minimalistic", "simple", "detailed"] as const;
type PdfColumnPresetId = (typeof PDF_COLUMN_PRESETS)[number];

function viewColumns(id: ConfigId): FieldKey[] {
  return getConfig(id).columns.filter((key) => !isFrameworkKey(key));
}

const PRESET_COLUMNS: Record<PdfColumnPresetId, readonly FieldKey[]> = {
  minimalistic: viewColumns("minimalistic"),
  simple: viewColumns("simple"),
  detailed: viewColumns("detailed"),
};

/** Every column used by a preset, in the detailed plan's order. */
const ALL_EXPORT_COLUMNS: readonly FieldKey[] = (() => {
  const ordered = [...PRESET_COLUMNS.detailed];
  const seen = new Set<FieldKey>(ordered);
  for (const id of PDF_COLUMN_PRESETS) {
    for (const key of PRESET_COLUMNS[id]) {
      if (seen.has(key)) continue;
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
})();

function sameColumnSet(columns: readonly FieldKey[], selected: ReadonlySet<FieldKey>): boolean {
  return columns.length === selected.size && columns.every((key) => selected.has(key));
}

function presetMatching(selected: ReadonlySet<FieldKey>): PdfColumnPresetId | "custom" {
  for (const id of PDF_COLUMN_PRESETS) {
    if (sameColumnSet(PRESET_COLUMNS[id], selected)) return id;
  }
  return "custom";
}

export function PdfExportMenu({
  configId,
  onExport,
}: {
  configId: ConfigId;
  onExport: (options: PdfExportOptions) => Promise<void>;
}) {
  const { t } = useTranslation();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const presetId = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [orientation, setOrientation] = useState<PdfPageOrientation>("portrait");
  const [selected, setSelected] = useState<Set<FieldKey>>(new Set());

  const previousConfigId = useRef(configId);
  const preset = presetMatching(selected);
  const presetOptions = useMemo(
    () => [
      ...PDF_COLUMN_PRESETS.map((id) => ({
        value: id,
        label: t(`configs.${id}.label`),
      })),
      { value: "custom", label: t("pdf.custom") },
    ],
    [t],
  );

  const close = useCallback(() => {
    setOpen(false);
    rootRef.current?.querySelector("button")?.focus();
  }, []);

  const applyView = useCallback((id: ConfigId) => {
    const columns = viewColumns(id);
    setOrientation(columns.length >= 5 ? "landscape" : "portrait");
    setSelected(new Set(columns));
  }, []);

  const openMenu = () => {
    applyView(configId);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (previousConfigId.current === configId) return;
    previousConfigId.current = configId;
    applyView(configId);
  }, [configId, applyView]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) close();
    };
    const onPointer = (event: MouseEvent) => {
      if (busy) return;
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, busy, close]);

  const applyPreset = (value: string) => {
    if (value === "custom") return;
    if (!PDF_COLUMN_PRESETS.includes(value as PdfColumnPresetId)) return;
    setSelected(new Set(PRESET_COLUMNS[value as PdfColumnPresetId]));
  };

  const toggleColumn = (key: FieldKey) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const exportPdf = async () => {
    const columns = ALL_EXPORT_COLUMNS.filter((key) => selected.has(key));
    if (columns.length === 0 || busy) return;
    setBusy(true);
    try {
      await onExport({ orientation, columns });
      setOpen(false);
    } catch {
      // The caller reports the failure and rethrows so the menu stays open.
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="outline"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          if (busy) return;
          if (open) close();
          else openMenu();
        }}
      >
        <PdfIcon className="h-3.5 w-3.5" />
        {t("toolbar.exportPdf")}
        <ChevronDownIcon
          className={["h-3.5 w-3.5 text-slate-500 transition-transform", open ? "rotate-180" : ""].join(
            " ",
          )}
        />
      </Button>
      {open && (
        <div
          ref={panelRef}
          id={menuId}
          role="dialog"
          aria-label={t("toolbar.exportPdf")}
          tabIndex={-1}
          className="absolute left-0 top-full z-30 mt-2 flex w-80 max-w-[calc(100vw-2rem)] max-h-[min(32rem,calc(100dvh-4.5rem))] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-lg focus:outline-none"
        >
          <div className="shrink-0 space-y-1.5 px-3 pt-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {t("pdf.orientation")}
            </p>
            <div
              role="radiogroup"
              aria-label={t("pdf.orientation")}
              className="grid grid-cols-2 gap-1 rounded-md bg-slate-100 p-0.5"
            >
              {(["portrait", "landscape"] as const).map((value) => {
                const active = orientation === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={busy}
                    onClick={() => setOrientation(value)}
                    className={[
                      "h-8 rounded-[5px] text-xs font-medium",
                      active
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    ].join(" ")}
                  >
                    {t(value === "portrait" ? "pdf.portrait" : "pdf.landscape")}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex min-h-0 shrink flex-col px-3">
            <label
              htmlFor={presetId}
              className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500"
            >
              {t("pdf.columns")}
            </label>
            <Select
              id={presetId}
              value={preset}
              disabled={busy}
              options={presetOptions}
              onChange={(event) => applyPreset(event.target.value)}
              className="mt-1.5 shrink-0 border-slate-200 bg-white"
            />
            <ul className="mt-2 min-h-0 space-y-0.5 overflow-y-auto overscroll-contain border-t border-slate-100 pt-1">
              {ALL_EXPORT_COLUMNS.map((key) => (
                <li key={key}>
                  <label className="flex items-start gap-2 rounded px-1 py-1 text-sm leading-snug text-slate-800 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={selected.has(key)}
                      disabled={busy}
                      onChange={() => toggleColumn(key)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-teal-800"
                    />
                    <span>{t(`columns.${key}.label`)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          {selected.size === 0 && (
            <p className="shrink-0 px-3 pt-2 text-xs text-slate-500">{t("pdf.selectColumn")}</p>
          )}
          <div className="mt-2 shrink-0 border-t border-slate-100 px-3 py-2.5">
            <Button
              variant="primary"
              className="w-full"
              disabled={busy || selected.size === 0}
              onClick={() => void exportPdf()}
            >
              {busy ? t("pdf.exporting") : t("pdf.export")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
