"use client";

import { Fragment, useState, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/atoms/IconButton";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CommentIcon,
  DocumentIcon,
  PlusIcon,
  TrashIcon,
  GripIcon,
} from "@/components/atoms/icons";
import { SequenceCell } from "@/components/molecules/SequenceCell";
import { FrameworkSummaryCell } from "@/components/organisms/institutional/FrameworkSummaryCell";
import { InstitutionalPanel } from "@/components/organisms/institutional/InstitutionalPanel";
import {
  isFrameworkKey,
  type FrameworkKey,
  type InstitutionalAnalysis,
} from "@/lib/institutional";
import type { ActivityRow, ColumnDef, FieldKey, RowDocument } from "@/lib/types";
import {
  getFieldDiffKind,
  type PendingDisplayRow,
  type PendingRowKind,
} from "@/lib/ai/pending-diff";
import { getRowFieldValue } from "@/lib/sequence";

function rowSurfaceClass(kind: PendingRowKind, dragging: boolean): string {
  if (dragging) return "bg-teal-50/70 opacity-45";
  if (kind === "deleted") return "bg-red-50/50";
  if (kind === "added") return "bg-teal-50/40 hover:bg-teal-50/70";
  if (kind === "modified") return "bg-teal-50/20 hover:bg-teal-50/40";
  return "hover:bg-slate-50/60";
}

function stickyTone(kind: PendingRowKind): string {
  if (kind === "deleted") return "bg-red-50/50 group-hover:bg-red-50/80";
  if (kind === "added") return "bg-teal-50/40 group-hover:bg-teal-50/70";
  if (kind === "modified") return "bg-teal-50/20 group-hover:bg-teal-50/40";
  return "bg-white group-hover:bg-slate-50";
}

export function SequenceTable({
  displayRows,
  columns,
  effectiveRowCount,
  onChangeField,
  onClearManualStart,
  onInsertBelow,
  onDelete,
  onMove,
  onOpenComment,
  onOpenDocument,
  onAddDocument,
  onChangeInstitutional,
}: {
  displayRows: PendingDisplayRow[];
  columns: ColumnDef[];
  /** Number of live (non-deleted) rows — used to disable delete. */
  effectiveRowCount: number;
  onChangeField: (rowId: string, key: FieldKey, value: string | number | null) => void;
  onClearManualStart: (rowId: string) => void;
  onInsertBelow: (effectiveIndex: number) => void;
  onDelete: (rowId: string) => void;
  onMove: (fromEffective: number, toEffective: number) => void;
  onOpenComment: (rowId: string) => void;
  onOpenDocument: (rowId: string, documentId: string) => void;
  onAddDocument: (rowId: string) => void;
  onChangeInstitutional: (rowId: string, institutional: InstitutionalAnalysis) => void;
}) {
  const { t } = useTranslation();
  const [openByRow, setOpenByRow] = useState<Record<string, FrameworkKey[]>>({});
  const [draggingEffective, setDraggingEffective] = useState<number | null>(null);
  /** Insertion slot in [0, effectiveRowCount] among live rows. */
  const [dropSlot, setDropSlot] = useState<number | null>(null);

  const toggleFramework = (rowId: string, key: FrameworkKey) => {
    setOpenByRow((prev) => {
      const current = prev[rowId] ?? [];
      const next = current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key];
      return { ...prev, [rowId]: next };
    });
  };

  const clearDrag = () => {
    setDraggingEffective(null);
    setDropSlot(null);
  };

  const updateDropSlot = (e: DragEvent, effectiveIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggingEffective === null || effectiveIndex < 0) return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const before = e.clientY < rect.top + rect.height / 2;
    const slot = before ? effectiveIndex : effectiveIndex + 1;

    if (slot === draggingEffective || slot === draggingEffective + 1) {
      setDropSlot(null);
      return;
    }
    setDropSlot(slot);
  };

  const handleDrop = () => {
    if (draggingEffective === null || dropSlot === null) {
      clearDrag();
      return;
    }
    let to = dropSlot;
    if (draggingEffective < dropSlot) to = dropSlot - 1;
    if (to !== draggingEffective) onMove(draggingEffective, to);
    clearDrag();
  };

  return (
    <div className="@container overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-max border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90">
            <th className="sticky left-0 z-20 w-10 bg-slate-50 px-1 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
              #
            </th>
            {columns.map((col, i) => (
              <th
                key={col.key}
                style={{ minWidth: col.minWidth }}
                className={[
                  "px-2 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500",
                  i === 0
                    ? "sticky left-10 z-20 bg-slate-50 shadow-[1px_0_0_0_rgba(226,232,240,1)]"
                    : "",
                ].join(" ")}
              >
                <span
                  className="flex items-center gap-1"
                  title={
                    isFrameworkKey(col.key)
                      ? t(`institutional.${col.key}.question`)
                      : undefined
                  }
                >
                  {col.label}
                  {col.key === "duration" && (
                    <span className="normal-case tracking-normal text-slate-400">
                      {t("table.durationUnit")}
                    </span>
                  )}
                  {col.computed && (
                    <span className="normal-case tracking-normal font-normal text-slate-400">
                      {t("table.auto")}
                    </span>
                  )}
                </span>
              </th>
            ))}
            <th className="sticky right-[9.25rem] z-20 w-36 min-w-36 bg-slate-50 px-2 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 shadow-[-1px_0_0_0_rgba(226,232,240,1)]">
              {t("table.documents")}
            </th>
            <th className="sticky right-0 z-20 w-[9.25rem] bg-slate-50 px-2 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 shadow-[-1px_0_0_0_rgba(226,232,240,1)]">
              {t("table.actions")}
            </th>
          </tr>
        </thead>
        <tbody
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setDropSlot(null);
            }
          }}
        >
          {displayRows.map((item) => {
            const { row, kind, effectiveIndex, baseline } = item;
            const isDeleted = kind === "deleted";
            const isLive = effectiveIndex >= 0;
            const showLineBefore =
              isLive && dropSlot === effectiveIndex;
            const showLineAfter =
              isLive &&
              dropSlot === effectiveRowCount &&
              effectiveIndex === effectiveRowCount - 1;
            const hasComment = Boolean(row.aiComment?.trim());
            const documents = row.documents ?? [];
            const documentChanged = (document: RowDocument) => {
              if (kind === "added") return true;
              if (kind !== "modified" || !baseline) return false;
              const previous = (baseline.documents ?? []).find(
                (item) => item.id === document.id,
              );
              if (!previous) return true;
              return (
                previous.title !== document.title ||
                previous.content !== document.content
              );
            };
            const numberLabel = isDeleted ? t("common.emDash") : String(effectiveIndex + 1);

            const openKeys = (openByRow[row.id] ?? []).filter((key) =>
              columns.some((col) => col.key === key),
            );
            const showPanel = !isDeleted && openKeys.length > 0;

            return (
              <Fragment key={item.key}>
              <tr
                onDragEnd={clearDrag}
                onDragOver={
                  isLive
                    ? (e) => updateDropSlot(e, effectiveIndex)
                    : undefined
                }
                onDrop={
                  isLive
                    ? (e) => {
                        e.preventDefault();
                        handleDrop();
                      }
                    : undefined
                }
                className={[
                  "group border-b border-slate-100 transition-[background-color,opacity]",
                  rowSurfaceClass(
                    kind,
                    draggingEffective === effectiveIndex && isLive,
                  ),
                ].join(" ")}
              >
                <td
                  className={[
                    "sticky left-0 z-10 h-px px-1 py-1 text-center shadow-[1px_0_0_0_rgba(226,232,240,1)]",
                    stickyTone(kind),
                    showLineBefore ? "border-t-4 border-t-teal-800" : "",
                    showLineAfter ? "border-b-4 border-b-teal-800" : "",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "flex h-full flex-col items-center justify-center gap-0.5",
                      isDeleted ? "text-red-400" : "text-slate-400",
                    ].join(" ")}
                  >
                    {isLive ? (
                      <span
                        draggable
                        className="cursor-grab active:cursor-grabbing"
                        title={t("table.dragToReorder")}
                        onDragStart={(e) => {
                          setDraggingEffective(effectiveIndex);
                          setDropSlot(null);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData(
                            "text/plain",
                            String(effectiveIndex),
                          );
                          const rowEl = (e.currentTarget as HTMLElement).closest(
                            "tr",
                          );
                          if (rowEl) {
                            e.dataTransfer.setDragImage(rowEl, 24, 16);
                          }
                        }}
                      >
                        <GripIcon className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span className="h-3.5 w-3.5" aria-hidden />
                    )}
                    <span
                      className={[
                        "text-[11px] tabular-nums",
                        isDeleted ? "text-red-500 line-through" : "text-slate-500",
                      ].join(" ")}
                    >
                      {numberLabel}
                    </span>
                  </div>
                </td>
                {columns.map((col, i) => {
                  const fieldDiff = getFieldDiffKind(
                    kind,
                    baseline,
                    row,
                    col.key,
                  );
                  const previousValue = baseline
                    ? getRowFieldValue(baseline, col.key)
                    : null;
                  const frameworkKey = isFrameworkKey(col.key) ? col.key : null;
                  return (
                    <td
                      key={col.key}
                      style={{
                        minWidth: col.minWidth,
                        maxWidth: col.minWidth + 120,
                      }}
                      className={[
                        "h-px px-1 py-1",
                        i === 0
                          ? `sticky left-10 z-10 shadow-[1px_0_0_0_rgba(226,232,240,1)] ${stickyTone(kind)}`
                          : "",
                        showLineBefore ? "border-t-4 border-t-teal-800" : "",
                        showLineAfter ? "border-b-4 border-b-teal-800" : "",
                      ].join(" ")}
                    >
                      <div className="flex h-full flex-col justify-start">
                        {frameworkKey ? (
                          <FrameworkSummaryCell
                            framework={frameworkKey}
                            analysis={row.institutional}
                            open={openKeys.includes(frameworkKey)}
                            changed={fieldDiff === "changed" || fieldDiff === "added"}
                            readOnly={isDeleted}
                            onToggle={() => toggleFramework(row.id, frameworkKey)}
                          />
                        ) : (
                          <SequenceCell
                            row={row}
                            column={col}
                            readOnly={isDeleted}
                            fieldDiff={fieldDiff}
                            previousValue={previousValue}
                            onChange={(key, value) =>
                              onChangeField(row.id, key, value)
                            }
                            onClearManualStart={
                              col.key === "startTime" && !isDeleted
                                ? () => onClearManualStart(row.id)
                                : undefined
                            }
                          />
                        )}
                      </div>
                    </td>
                  );
                })}
                <td
                  className={[
                    "sticky right-[9.25rem] z-10 h-px px-1 py-1 align-top shadow-[-1px_0_0_0_rgba(226,232,240,1)]",
                    stickyTone(kind),
                    showLineBefore ? "border-t-4 border-t-teal-800" : "",
                    showLineAfter ? "border-b-4 border-b-teal-800" : "",
                  ].join(" ")}
                >
                  <div className="flex flex-wrap items-center gap-0.5 pt-0.5">
                    {documents.map((document) => {
                      const label = document.title.trim() || t("documents.untitled");
                      const changed = documentChanged(document);
                      return (
                        <button
                          key={document.id}
                          type="button"
                          title={label}
                          aria-label={label}
                          disabled={isDeleted}
                          onClick={() => onOpenDocument(row.id, document.id)}
                          className={[
                            "inline-flex h-7 max-w-full items-center gap-1 rounded-md px-1.5 text-[11px] transition-colors",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/30",
                            "disabled:pointer-events-none disabled:opacity-35",
                            changed
                              ? "bg-teal-50 text-teal-800 ring-1 ring-teal-700/30 hover:bg-teal-100"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                          ].join(" ")}
                        >
                          <DocumentIcon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                    {!isDeleted && (
                      <IconButton
                        label={t("table.addDocument")}
                        onClick={() => onAddDocument(row.id)}
                      >
                        <PlusIcon />
                      </IconButton>
                    )}
                  </div>
                </td>
                <td
                  className={[
                    "sticky right-0 z-10 h-px px-1.5 py-1 shadow-[-1px_0_0_0_rgba(226,232,240,1)]",
                    stickyTone(kind),
                    showLineBefore ? "border-t-4 border-t-teal-800" : "",
                    showLineAfter ? "border-b-4 border-b-teal-800" : "",
                  ].join(" ")}
                >
                  {!isDeleted && (
                    <div className="flex h-full items-start justify-end gap-0.5 pt-0.5">
                      {hasComment && (
                        <IconButton
                          label={t("table.viewAiComment")}
                          className="text-teal-800 hover:bg-teal-50 hover:text-teal-900"
                          onClick={() => onOpenComment(row.id)}
                        >
                          <CommentIcon />
                        </IconButton>
                      )}
                      <IconButton
                        label={t("table.moveUp")}
                        disabled={effectiveIndex <= 0}
                        onClick={() =>
                          onMove(effectiveIndex, effectiveIndex - 1)
                        }
                      >
                        <ChevronUpIcon />
                      </IconButton>
                      <IconButton
                        label={t("table.moveDown")}
                        disabled={effectiveIndex >= effectiveRowCount - 1}
                        onClick={() =>
                          onMove(effectiveIndex, effectiveIndex + 1)
                        }
                      >
                        <ChevronDownIcon />
                      </IconButton>
                      <IconButton
                        label={t("table.insertBelow")}
                        onClick={() => onInsertBelow(effectiveIndex)}
                      >
                        <PlusIcon />
                      </IconButton>
                      <IconButton
                        label={t("table.deleteRow")}
                        tone="danger"
                        disabled={effectiveRowCount <= 1}
                        onClick={() => onDelete(row.id)}
                      >
                        <TrashIcon />
                      </IconButton>
                    </div>
                  )}
                </td>
              </tr>
              {showPanel && (
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <td colSpan={columns.length + 3} className="p-0">
                    <InstitutionalPanel
                      analysis={row.institutional}
                      openKeys={openKeys}
                      onChange={(institutional) =>
                        onChangeInstitutional(row.id, institutional)
                      }
                      onClose={(key) => toggleFramework(row.id, key)}
                    />
                  </td>
                </tr>
              )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Build a trivial unchanged display list when there is no pending proposal. */
export function toUnchangedDisplayRows(rows: ActivityRow[]): PendingDisplayRow[] {
  return rows.map((row, index) => ({
    key: row.id,
    kind: "unchanged" as const,
    effectiveIndex: index,
    row,
    baseline: row,
  }));
}
