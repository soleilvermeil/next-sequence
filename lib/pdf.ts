import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { FieldKey, SequenceState } from "./types";
import { visibleConfigId } from "./configs";
import { INSTITUTIONAL_FEATURES_ENABLED } from "./features";
import { getRowFieldValue, totalDurationMinutes } from "./sequence";
import { formatDurationShort } from "./time";
import {
  activityTypeLabel,
  configLabel,
  getActiveLocale,
  localizeColumn,
  tFor,
  type AppLocale,
} from "@/lib/i18n";
import type { NamedActivityType } from "./activity-types";
import { isFrameworkKey } from "./institutional";
import { institutionalAppendix } from "./institutional-format";

/** Standard PDF fonts cannot encode Greek, arrows, or other symbols, so text uses DejaVu Sans. */
const PDF_FONT = "DejaVuSans";

type PdfFontFiles = {
  regular: string;
  bold: string;
};

let pdfFontFiles: Promise<PdfFontFiles> | null = null;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function loadPdfFontFiles(): Promise<PdfFontFiles> {
  if (!pdfFontFiles) {
    pdfFontFiles = Promise.all([
      fetch("/fonts/DejaVuSans.ttf"),
      fetch("/fonts/DejaVuSans-Bold.ttf"),
    ])
      .then(async ([regularRes, boldRes]) => {
        if (!regularRes.ok || !boldRes.ok) {
          throw new Error("Missing PDF font");
        }
        const [regularBuf, boldBuf] = await Promise.all([
          regularRes.arrayBuffer(),
          boldRes.arrayBuffer(),
        ]);
        return {
          regular: bytesToBase64(new Uint8Array(regularBuf)),
          bold: bytesToBase64(new Uint8Array(boldBuf)),
        };
      })
      .catch((err: unknown) => {
        pdfFontFiles = null;
        throw err;
      });
  }
  return pdfFontFiles;
}

function registerPdfFonts(doc: jsPDF, files: PdfFontFiles): void {
  doc.addFileToVFS("DejaVuSans.ttf", files.regular);
  doc.addFont("DejaVuSans.ttf", PDF_FONT, "normal");
  doc.addFileToVFS("DejaVuSans-Bold.ttf", files.bold);
  doc.addFont("DejaVuSans-Bold.ttf", PDF_FONT, "bold");
}

function safeFilename(title: string): string {
  return title.replace(/[^\w\s-]/g, "").trim() || "lesson-sequence";
}

function cellDisplay(
  key: string,
  value: string | number | null,
  locale: AppLocale,
  emDash: string,
): string {
  if (value === null || value === undefined || value === "") return emDash;
  if (key === "activityType" && typeof value === "string") {
    return activityTypeLabel(value as NamedActivityType | "", locale) || emDash;
  }
  return String(value);
}

export type PdfPageOrientation = "portrait" | "landscape";

export interface PdfExportOptions {
  orientation: PdfPageOrientation;
  /** Column keys to include. The PDF uses this order. */
  columns: FieldKey[];
}

/**
 * Export the chosen columns as a multi-page PDF.
 * Headers repeat on every page; rows are kept intact when they fit.
 */
export async function exportSequenceToPdf(
  state: SequenceState,
  locale: AppLocale = getActiveLocale(),
  options: PdfExportOptions,
): Promise<void> {
  const t = tFor(locale);
  const shownConfigId = visibleConfigId(state.configId);
  const columns = options.columns
    .filter((key) => !isFrameworkKey(key))
    .map((key) => localizeColumn(key, locale));
  if (columns.length === 0) return;

  const fonts = await loadPdfFontFiles();
  const wide = columns.length >= 5;
  const emDash = t("common.emDash");

  const doc = new jsPDF({
    orientation: options.orientation,
    unit: "mm",
    format: "a4",
  });
  registerPdfFonts(doc, fonts);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const title = state.title.trim() || t("common.untitledLesson");
  const durationLabel = formatDurationShort(totalDurationMinutes(state.rows));
  const cfgLabel = configLabel(shownConfigId, locale);
  const count = state.rows.length;
  const suffix = t(count === 1 ? "pdf.activitySuffix_one" : "pdf.activitySuffix_other");

  doc.setFont(PDF_FONT, "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(title, marginX, 16);

  doc.setFont(PDF_FONT, "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    t("pdf.meta", {
      config: cfgLabel,
      count,
      suffix,
      duration: durationLabel,
    }),
    marginX,
    22,
  );

  const head = [
    [
      "#",
      ...columns.map((c) =>
        c.key === "duration" ? t("columns.duration.headerWithUnit") : c.label,
      ),
    ],
  ];

  const body = state.rows.map((row, index) => [
    String(index + 1),
    ...columns.map((col) =>
      cellDisplay(col.key, getRowFieldValue(row, col.key), locale, emDash),
    ),
  ]);

  const totalWeight =
    0.45 +
    columns.reduce((sum, col) => {
      if (col.key === "task" || col.key === "activity") return sum + 2.4;
      if (col.key === "stage" || col.key === "activityTitle") return sum + 1.4;
      if (col.kind === "textarea") return sum + 2;
      if (col.kind === "number" || col.kind === "time" || col.kind === "computed")
        return sum + 0.7;
      if (col.kind === "select") return sum + 1.2;
      return sum + 1;
    }, 0);

  const usableWidth = pageWidth - marginX * 2;
  const columnStyles: Record<number, { cellWidth: number; halign?: "left" | "center" | "right" }> =
    {
      0: {
        cellWidth: (0.45 / totalWeight) * usableWidth,
        halign: "center",
      },
    };

  columns.forEach((col, i) => {
    let weight = 1;
    if (col.key === "task" || col.key === "activity") weight = 2.4;
    else if (col.key === "stage" || col.key === "activityTitle") weight = 1.4;
    else if (col.kind === "textarea") weight = 2;
    else if (col.kind === "number" || col.kind === "time" || col.kind === "computed")
      weight = 0.7;
    else if (col.kind === "select") weight = 1.2;

    columnStyles[i + 1] = {
      cellWidth: (weight / totalWeight) * usableWidth,
      halign:
        col.kind === "number" || col.kind === "time" || col.kind === "computed"
          ? "center"
          : "left",
    };
  });

  autoTable(doc, {
    head,
    body,
    startY: 26,
    margin: { left: marginX, right: marginX, top: 28, bottom: 16 },
    showHead: "everyPage",
    rowPageBreak: "avoid",
    tableWidth: usableWidth,
    styles: {
      font: PDF_FONT,
      fontSize: wide ? 8 : 9,
      cellPadding: { top: 2.2, right: 2, bottom: 2.2, left: 2 },
      valign: "top",
      overflow: "linebreak",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      minCellHeight: 8,
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [71, 85, 105],
      font: PDF_FONT,
      fontStyle: "bold",
      fontSize: wide ? 7.5 : 8,
      valign: "middle",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles,
    didDrawPage: (data) => {
      const page = data.pageNumber;
      doc.setFont(PDF_FONT, "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(t("brand.name"), marginX, pageHeight - 8);
      doc.text(t("pdf.page", { page }), pageWidth - marginX, pageHeight - 8, {
        align: "right",
      });

      if (page > 1) {
        doc.setFont(PDF_FONT, "bold");
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(title, marginX, 14);
        doc.setFont(PDF_FONT, "normal");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(t("pdf.continued", { config: cfgLabel }), marginX, 19);
      }
    },
  });

  const blocks = INSTITUTIONAL_FEATURES_ENABLED
    ? institutionalAppendix(state.rows, t)
    : [];
  if (blocks.length > 0) {
    const maxWidth = pageWidth - marginX * 2;
    const bodyColor: [number, number, number] = [30, 41, 59];
    const muted: [number, number, number] = [100, 116, 139];
    let y = 0;

    const ensureSpace = (needed: number) => {
      if (y === 0 || y + needed > pageHeight - 16) {
        doc.addPage();
        y = 16;
      }
    };

    const write = (
      text: string,
      size: number,
      font: "bold" | "normal",
      color: [number, number, number],
      indent: number,
    ) => {
      doc.setFont(PDF_FONT, font);
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const wrapped = doc.splitTextToSize(text, Math.max(20, maxWidth - indent)) as string[];
      for (const line of wrapped) {
        ensureSpace(5);
        doc.text(line, marginX + indent, y);
        y += size * 0.45 + 1.6;
      }
    };

    doc.addPage();
    y = 16;
    write(t("institutional.pdfHeading"), 13, "bold", [15, 23, 42], 0);
    y += 1;
    write(t("institutional.pdfIntro"), 8, "normal", muted, 0);
    y += 3;

    for (const block of blocks) {
      ensureSpace(12);
      write(block.title, 11, "bold", [15, 23, 42], 0);
      y += 1;
      for (const line of block.lines) {
        write(line.text, 8, line.bold ? "bold" : "normal", bodyColor, line.indent * 4);
      }
      y += 3;
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(255, 255, 255);
    doc.rect(pageWidth - marginX - 32, pageHeight - 11, 32, 5, "F");
    doc.setFont(PDF_FONT, "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(t("brand.name"), marginX, pageHeight - 8);
    doc.text(
      t("pdf.pageOf", { page: i, total: totalPages }),
      pageWidth - marginX,
      pageHeight - 8,
      { align: "right" },
    );
  }

  doc.save(`${safeFilename(title)}.pdf`);
}
