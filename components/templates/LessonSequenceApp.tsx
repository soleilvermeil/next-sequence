"use client";

import { useCallback, useMemo, useState } from "react";
import { SequenceToolbar } from "@/components/organisms/SequenceToolbar";
import {
  SequenceTable,
  toUnchangedDisplayRows,
} from "@/components/organisms/SequenceTable";
import { PlayMode, createInitialPlayState } from "@/components/organisms/PlayMode";
import { AiAssistantPanel } from "@/components/organisms/AiAssistantPanel";
import { ConfigSwitchModal } from "@/components/molecules/ConfigSwitchModal";
import { PlayStartModal } from "@/components/molecules/PlayStartModal";
import { DocumentModal } from "@/components/molecules/DocumentModal";
import { RowCommentModal } from "@/components/molecules/RowCommentModal";
import { LanguageSwitch } from "@/components/molecules/LanguageSwitch";
import { Badge } from "@/components/atoms/Badge";
import { useLocale } from "@/components/providers/I18nProvider";
import { getConfig, visibleConfigId } from "@/lib/configs";
import {
  configDescription,
  configLabel,
  localizeColumns,
} from "@/lib/i18n";
import {
  addRowDocument,
  deleteRowDocument,
  updateRowDocument,
} from "@/lib/documents";
import {
  analyzeConfigSwitch,
  clearManualStart,
  clearRowComment,
  createEmptySequence,
  deleteRow,
  insertRowAt,
  moveRow,
  recomputeTimes,
  updateRowField,
  updateRowInstitutional,
} from "@/lib/sequence";
import {
  buildPendingDisplayRows,
  sequencesEqual,
} from "@/lib/ai/pending-diff";
import {
  formatClarificationAnswers,
  formatClarificationPrompt,
  isClarificationForm,
  type ClarificationAnswer,
} from "@/lib/clarification";
import { newId } from "@/lib/id";
import { exportSequenceToXlsx, importSequenceFromXlsx } from "@/lib/xlsx";
import { exportSequenceToPdf } from "@/lib/pdf";
import { exportSequenceTimeline } from "@/lib/timeline-export";
import type {
  ChatMessage,
  ConfigId,
  ConfigSwitchImpact,
  FieldKey,
  PlayModeOption,
  PlayState,
  SequenceState,
} from "@/lib/types";

function newChatId() {
  return newId();
}

export function LessonSequenceApp() {
  const { t, locale } = useLocale();
  const [accepted, setAccepted] = useState<SequenceState>(() =>
    recomputeTimesState(createEmptySequence("simple")),
  );
  const [pending, setPending] = useState<SequenceState | null>(null);
  const [pendingSwitch, setPendingSwitch] = useState<ConfigSwitchImpact | null>(
    null,
  );
  const [playOpen, setPlayOpen] = useState(false);
  const [play, setPlay] = useState<PlayState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [aiOpen, setAiOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [commentRowId, setCommentRowId] = useState<string | null>(null);
  const [documentEditor, setDocumentEditor] = useState<{
    rowId: string;
    documentId: string;
    /** Drop the document on close when the teacher never typed anything. */
    discardIfEmpty: boolean;
  } | null>(null);

  const effective = pending ?? accepted;
  const hasPending = pending !== null;

  const shownConfigId = visibleConfigId(effective.configId);
  const config = getConfig(shownConfigId);
  const columns = useMemo(
    () => localizeColumns(config.columns, locale),
    [config.columns, locale],
  );

  const displayRows = useMemo(() => {
    if (!pending) return toUnchangedDisplayRows(accepted.rows);
    return buildPendingDisplayRows(accepted, pending);
  }, [accepted, pending]);

  const commentRow = commentRowId
    ? effective.rows.find((r) => r.id === commentRowId)
    : undefined;
  const commentIndex = commentRow
    ? effective.rows.findIndex((r) => r.id === commentRow.id)
    : -1;

  const documentRow = documentEditor
    ? effective.rows.find((row) => row.id === documentEditor.rowId)
    : undefined;
  const documentIndex = documentRow
    ? effective.rows.findIndex((row) => row.id === documentRow.id)
    : -1;
  const editingDocument = documentRow?.documents?.find(
    (document) => document.id === documentEditor?.documentId,
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  /** Mutate the live sequence (pending if reviewing AI changes, else accepted). */
  const updateLive = useCallback(
    (updater: (s: SequenceState) => SequenceState) => {
      if (pending) {
        const next = recomputeTimesState(updater(pending));
        if (sequencesEqual(next, accepted)) setPending(null);
        else setPending(next);
      } else {
        setAccepted((s) => recomputeTimesState(updater(s)));
      }
    },
    [pending, accepted],
  );

  const applyConfig = (id: ConfigId) => {
    updateLive((s) => ({ ...s, configId: id }));
    setPendingSwitch(null);
  };

  const requestConfigChange = (id: ConfigId) => {
    const fromId = visibleConfigId(effective.configId);
    if (id === fromId) return;
    const impact = analyzeConfigSwitch(fromId, id, effective.rows);
    if (impact.droppedWithData.length > 0) {
      setPendingSwitch(impact);
    } else {
      applyConfig(id);
    }
  };

  const handleImport = async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const { state: next, warnings } = importSequenceFromXlsx(
        buffer,
        effective,
        file.name,
        locale,
      );
      setAccepted(next);
      setPending(null);
      const messages = [t("toast.imported")];
      if (warnings.length) messages.push(...warnings);
      const shownNext = visibleConfigId(next.configId);
      if (shownNext !== visibleConfigId(effective.configId)) {
        messages.push(
          t("toast.switchedView", {
            view: configLabel(shownNext, locale),
          }),
        );
      }
      showToast(messages.join(" "));
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("toast.importFailed"),
      );
    }
  };

  const startPlay = (mode: PlayModeOption) => {
    setPlay(createInitialPlayState(effective.rows, mode));
    setPlayOpen(false);
  };

  const keepAllPending = () => {
    if (!pending) return;
    setAccepted(pending);
    setPending(null);
  };

  const undoAllPending = () => {
    setPending(null);
  };

  const sendChat = useCallback(
    async (text: string, history?: ChatMessage[]) => {
      const prior = (history ?? chatMessages).map((message) =>
        message.form && !message.formResponse
          ? { ...message, formResponse: { status: "dismissed" as const } }
          : message,
      );
      const userMessage: ChatMessage = {
        id: newChatId(),
        role: "user",
        content: text,
      };
      const nextMessages = [...prior, userMessage];
      setChatMessages(nextMessages);
      setChatBusy(true);
      setChatError(null);
      setAiOpen(true);

      const sequenceForAi = pending ?? accepted;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextMessages,
            sequence: sequenceForAi,
          }),
        });
        const data = (await res.json()) as {
          reply?: string;
          sequence?: SequenceState;
          form?: unknown;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
        if (data.sequence) {
          const next = recomputeTimesState(data.sequence);
          // Diff always against the last accepted baseline.
          if (sequencesEqual(next, accepted)) {
            setPending(null);
          } else {
            setPending(next);
          }
        }
        const form = isClarificationForm(data.form) ? data.form : undefined;
        const spoken = data.reply?.trim() ?? "";
        const transcript = form ? formatClarificationPrompt(form) : "";
        const content = !form
          ? spoken || "Done."
          : !spoken || spoken === transcript || spoken === form.intro.trim()
            ? transcript
            : `${spoken}\n\n${transcript}`;
        setChatMessages((prev) => [
          ...prev,
          {
            id: newChatId(),
            role: "assistant",
            content,
            ...(form ? { form } : {}),
          },
        ]);
      } catch (err) {
        setChatError(
          err instanceof Error ? err.message : t("ai.somethingWrong"),
        );
      } finally {
        setChatBusy(false);
      }
    },
    [chatMessages, accepted, pending],
  );

  const submitClarification = (messageId: string, answers: ClarificationAnswer[]) => {
    const message = chatMessages.find((item) => item.id === messageId);
    if (!message?.form || message.formResponse) return;
    const history = chatMessages.map((item) =>
      item.id === messageId
        ? { ...item, formResponse: { status: "answered" as const, answers } }
        : item,
    );
    void sendChat(formatClarificationAnswers(message.form, answers), history);
  };

  const askSolveComment = () => {
    if (!commentRow?.aiComment) return;
    const label =
      (commentRow.activityTitle ?? "").trim() ||
      commentRow.activity.trim() ||
      `Activity ${commentIndex >= 0 ? commentIndex + 1 : ""}`.trim();
    const prompt = [
      `Please address this AI comment on row id ${commentRow.id} (${label}):`,
      `"${commentRow.aiComment}"`,
      "",
      "Use your tools to update the sequence as needed. When the issue is resolved, clear the row comment (or replace it if something still needs attention).",
    ].join("\n");
    setCommentRowId(null);
    void sendChat(prompt);
  };

  const openNewDocument = (rowId: string) => {
    const documentId = newId();
    updateLive((sequence) => ({
      ...sequence,
      rows: addRowDocument(sequence.rows, rowId, {
        id: documentId,
        title: "",
        content: "",
      }),
    }));
    setDocumentEditor({ rowId, documentId, discardIfEmpty: true });
  };

  const changeEditingDocument = (patch: { title?: string; content?: string }) => {
    if (!documentEditor || !editingDocument) return;
    const { rowId, documentId } = documentEditor;
    const nextTitle = patch.title ?? editingDocument.title;
    const nextContent = patch.content ?? editingDocument.content;
    if (documentEditor.discardIfEmpty && (nextTitle.trim() || nextContent.trim())) {
      setDocumentEditor({ ...documentEditor, discardIfEmpty: false });
    }
    updateLive((sequence) => ({
      ...sequence,
      rows: updateRowDocument(sequence.rows, rowId, documentId, patch),
    }));
  };

  const closeDocumentEditor = () => {
    const current = documentEditor;
    setDocumentEditor(null);
    if (!current?.discardIfEmpty) return;
    const row = effective.rows.find((item) => item.id === current.rowId);
    const document = row?.documents?.find((item) => item.id === current.documentId);
    if (document && !document.title.trim() && !document.content.trim()) {
      updateLive((sequence) => ({
        ...sequence,
        rows: deleteRowDocument(sequence.rows, current.rowId, current.documentId),
      }));
    }
  };

  const deleteEditingDocument = () => {
    if (!documentEditor) return;
    const { rowId, documentId } = documentEditor;
    setDocumentEditor(null);
    updateLive((sequence) => ({
      ...sequence,
      rows: deleteRowDocument(sequence.rows, rowId, documentId),
    }));
  };

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-slate-200 bg-[linear-gradient(180deg,#f8fafb_0%,#f1f5f7_100%)] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1600px] items-start justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-slate-900 sm:text-3xl">
              {t("brand.name")}
            </p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">
              {t("brand.tagline")}
            </p>
          </div>
          <div className="flex shrink-0 items-start gap-2">
            {hasPending && <Badge tone="accent">{t("header.aiPending")}</Badge>}
            <LanguageSwitch />
          </div>
        </div>
      </header>

      <SequenceToolbar
        title={effective.title}
        configId={shownConfigId}
        titlePending={hasPending && pending!.title !== accepted.title}
        previousTitle={accepted.title}
        onTitleChange={(title) => updateLive((s) => ({ ...s, title }))}
        onConfigChange={requestConfigChange}
        onPlay={() => setPlayOpen(true)}
        onOpenAi={() => setAiOpen(true)}
        onExport={() => exportSequenceToXlsx(effective, locale)}
        onExportPdf={async (options) => {
          try {
            await exportSequenceToPdf(effective, locale, options);
          } catch {
            showToast(t("pdf.exportFailed"));
            throw new Error("pdf export failed");
          }
        }}
        onExportTimeline={() => {
          try {
            exportSequenceTimeline(effective, locale);
            showToast(t("timeline.exported"));
          } catch (err) {
            showToast(
              err instanceof Error ? err.message : t("timeline.renderFailed"),
            );
          }
        }}
        onImportFile={handleImport}
      />

      <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-[1600px]">
          <p className="mb-3 text-xs leading-relaxed text-slate-500">
            {configDescription(shownConfigId, locale)} {t("table.hint")}
            {hasPending && (
              <>
                {" "}
                <span className="text-teal-800">{t("table.pendingHint")}</span>
              </>
            )}
          </p>
          <SequenceTable
            displayRows={displayRows}
            columns={columns}
            effectiveRowCount={effective.rows.length}
            onChangeField={(rowId, key: FieldKey, value) =>
              updateLive((s) => ({
                ...s,
                rows: updateRowField(s.rows, rowId, key, value),
              }))
            }
            onClearManualStart={(rowId) =>
              updateLive((s) => ({
                ...s,
                rows: clearManualStart(s.rows, rowId),
              }))
            }
            onInsertBelow={(index) =>
              updateLive((s) => ({
                ...s,
                rows: insertRowAt(s.rows, index + 1),
              }))
            }
            onDelete={(rowId) =>
              updateLive((s) => ({
                ...s,
                rows: deleteRow(s.rows, rowId),
              }))
            }
            onMove={(from, to) =>
              updateLive((s) => ({
                ...s,
                rows: moveRow(s.rows, from, to),
              }))
            }
            onOpenComment={(rowId) => setCommentRowId(rowId)}
            onOpenDocument={(rowId, documentId) =>
              setDocumentEditor({ rowId, documentId, discardIfEmpty: false })
            }
            onAddDocument={openNewDocument}
            onChangeInstitutional={(rowId, institutional) =>
              updateLive((s) => ({
                ...s,
                rows: updateRowInstitutional(s.rows, rowId, institutional),
              }))
            }
          />
        </div>
      </main>

      <ConfigSwitchModal
        impact={pendingSwitch}
        onCancel={() => setPendingSwitch(null)}
        onConfirm={() => pendingSwitch && applyConfig(pendingSwitch.toId)}
      />

      <PlayStartModal
        open={playOpen}
        hasTiming={config.hasTiming}
        onClose={() => setPlayOpen(false)}
        onStart={startPlay}
      />

      <RowCommentModal
        open={Boolean(commentRow?.aiComment)}
        rowLabel={
          commentRow
            ? `${t("common.row")} ${commentIndex + 1}${
                commentRow.activity.trim()
                  ? ` — ${commentRow.activity.trim()}`
                  : ""
              }`
            : t("common.row")
        }
        comment={commentRow?.aiComment ?? ""}
        onClose={() => setCommentRowId(null)}
        onDelete={() => {
          if (!commentRowId) return;
          updateLive((s) => ({
            ...s,
            rows: clearRowComment(s.rows, commentRowId),
          }));
          setCommentRowId(null);
        }}
        onAskSolve={askSolveComment}
      />

      <DocumentModal
        open={Boolean(editingDocument)}
        rowLabel={
          documentRow
            ? `${t("common.row")} ${documentIndex + 1}${
                (documentRow.activityTitle ?? "").trim() || documentRow.activity.trim()
                  ? ` — ${(documentRow.activityTitle ?? "").trim() || documentRow.activity.trim()}`
                  : ""
              }`
            : t("common.row")
        }
        title={editingDocument?.title ?? ""}
        content={editingDocument?.content ?? ""}
        onTitleChange={(title) => changeEditingDocument({ title })}
        onContentChange={(content) => changeEditingDocument({ content })}
        onClose={closeDocumentEditor}
        onDelete={deleteEditingDocument}
      />

      <AiAssistantPanel
        open={aiOpen}
        messages={chatMessages}
        busy={chatBusy}
        error={chatError}
        hasPending={hasPending}
        onClose={() => setAiOpen(false)}
        onSend={(text) => void sendChat(text)}
        onSubmitForm={submitClarification}
        onClearError={() => setChatError(null)}
        onKeepAll={keepAllPending}
        onUndoAll={undoAllPending}
      />

      {play?.active && (
        <PlayMode
          title={effective.title}
          rows={effective.rows}
          play={play}
          onPlayChange={setPlay}
          onExit={() => setPlay(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function recomputeTimesState(state: SequenceState): SequenceState {
  return { ...state, rows: recomputeTimes(state.rows) };
}
