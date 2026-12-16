import * as XLSX from "xlsx";
import { newId } from "./id";
import type { ActivityRow, RowDocument } from "./types";

/** Stable sheet name (not a translated label) so import works in every locale. */
export const DOCUMENTS_SHEET = "Documents";

const DOCUMENT_HEADERS = ["segment", "title", "content"] as const;

export function normalizeDocuments(value: unknown): RowDocument[] {
  if (!Array.isArray(value)) return [];
  const documents: RowDocument[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const id = typeof raw.id === "string" && raw.id.trim() ? raw.id : newId();
    documents.push({
      id,
      title: typeof raw.title === "string" ? raw.title : "",
      content: typeof raw.content === "string" ? raw.content : "",
    });
  }
  return documents;
}

export function documentsEqual(
  a: RowDocument[] | undefined,
  b: RowDocument[] | undefined,
): boolean {
  const left = a ?? [];
  const right = b ?? [];
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i++) {
    if (left[i].id !== right[i].id) return false;
    if (left[i].title !== right[i].title) return false;
    if (left[i].content !== right[i].content) return false;
  }
  return true;
}

export function addRowDocument(
  rows: ActivityRow[],
  rowId: string,
  document: RowDocument,
): ActivityRow[] {
  return rows.map((row) =>
    row.id === rowId
      ? { ...row, documents: [...normalizeDocuments(row.documents), document] }
      : row,
  );
}

export function updateRowDocument(
  rows: ActivityRow[],
  rowId: string,
  documentId: string,
  patch: Partial<Pick<RowDocument, "title" | "content">>,
): ActivityRow[] {
  return rows.map((row) => {
    if (row.id !== rowId) return row;
    return {
      ...row,
      documents: normalizeDocuments(row.documents).map((document) =>
        document.id === documentId ? { ...document, ...patch } : document,
      ),
    };
  });
}

export function deleteRowDocument(
  rows: ActivityRow[],
  rowId: string,
  documentId: string,
): ActivityRow[] {
  return rows.map((row) =>
    row.id === rowId
      ? {
          ...row,
          documents: normalizeDocuments(row.documents).filter(
            (document) => document.id !== documentId,
          ),
        }
      : row,
  );
}

export function findRowDocument(
  row: ActivityRow | undefined,
  documentId: string,
): RowDocument | undefined {
  return normalizeDocuments(row?.documents).find((document) => document.id === documentId);
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\r\n/g, "\n");
}

function segmentIndex(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed - 1;
}

export function appendDocumentsSheet(book: XLSX.WorkBook, rows: ActivityRow[]): void {
  const data: { segment: number; title: string; content: string }[] = [];
  rows.forEach((row, index) => {
    for (const document of normalizeDocuments(row.documents)) {
      if (!document.title.trim() && !document.content.trim()) continue;
      data.push({
        segment: index + 1,
        title: document.title,
        content: document.content,
      });
    }
  });
  if (data.length === 0) return;
  const sheet = XLSX.utils.json_to_sheet(data, { header: [...DOCUMENT_HEADERS] });
  XLSX.utils.book_append_sheet(book, sheet, DOCUMENTS_SHEET);
}

export function readDocumentsByRow(
  book: XLSX.WorkBook,
  rowCount: number,
): { byRow: RowDocument[][]; orphanSegments: number[] } {
  const byRow = Array.from({ length: rowCount }, () => [] as RowDocument[]);
  const sheet = book.Sheets[DOCUMENTS_SHEET];
  if (!sheet) return { byRow, orphanSegments: [] };

  const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });
  const orphans: number[] = [];
  for (const record of records) {
    const title = cellText(record.title).trim();
    const content = cellText(record.content);
    if (!title && !content.trim()) continue;
    const index = segmentIndex(record.segment);
    if (index === null || index >= rowCount) {
      const segment = Number(String(record.segment).trim());
      if (Number.isInteger(segment) && segment > 0) orphans.push(segment);
      continue;
    }
    byRow[index].push({ id: newId(), title, content });
  }
  return { byRow, orphanSegments: [...new Set(orphans)] };
}
