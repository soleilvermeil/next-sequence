"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import { Spinner } from "@/components/atoms/Spinner";
import {
  CloseIcon,
  CollapseIcon,
  ExpandIcon,
  SendIcon,
  SparklesIcon,
} from "@/components/atoms/icons";
import { ClarificationFormCard } from "@/components/organisms/ClarificationFormCard";
import { clarificationVisibleReply, type ClarificationAnswer } from "@/lib/clarification";
import type { ChatMessage } from "@/lib/types";

export function AiAssistantPanel({
  open,
  messages,
  busy,
  error,
  hasPending,
  onClose,
  onSend,
  onSubmitForm,
  onClearError,
  onKeepAll,
  onUndoAll,
}: {
  open: boolean;
  messages: ChatMessage[];
  busy: boolean;
  error: string | null;
  hasPending: boolean;
  onClose: () => void;
  onSend: (text: string) => void;
  onSubmitForm: (messageId: string, answers: ClarificationAnswer[]) => void;
  onClearError: () => void;
  onKeepAll: () => void;
  onUndoAll: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [showLegalBanner, setShowLegalBanner] = useState(true);
  const [localAi, setLocalAi] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const openFormId =
    messages.find((message) => message.form && !message.formResponse)?.id ?? null;
  const [expandedForForm, setExpandedForForm] = useState<string | null>(null);
  if (openFormId && openFormId !== expandedForForm) {
    setExpandedForForm(openFormId);
    setExpanded(true);
  }
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, messages, busy]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void fetch("/api/ai")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { local?: boolean } | null) => {
        if (!cancelled && data?.local) setLocalAi(true);
      })
      .catch(() => {
        /* keep cloud privacy copy on failure */
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const dismissLegalBanner = () => {
    setShowLegalBanner(false);
  };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    onSend(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <aside
      className={[
        "fixed bottom-4 right-4 z-40 flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl transition-[width,height]",
        expanded
          ? "h-[min(48rem,calc(100vh-2rem))] w-[min(40rem,calc(100vw-2rem))]"
          : "h-[min(28rem,calc(100vh-5rem))] w-[min(22rem,calc(100vw-2rem))]",
      ].join(" ")}
      aria-label={t("ai.title")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/90 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-teal-800 text-white">
            <SparklesIcon className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{t("ai.title")}</p>
            <p className="truncate text-[11px] text-slate-500">
              {t("ai.subtitle")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <IconButton
            label={expanded ? t("ai.collapse") : t("ai.expand")}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </IconButton>
          <IconButton label={t("ai.close")} onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
      </div>

      {showLegalBanner && (
        <div className="shrink-0 border-b border-amber-500/40 bg-amber-300 px-3 py-2.5 text-amber-950">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-semibold leading-snug">
                {t("ai.legalBannerTitle")}
              </p>
              <p className="text-[11px] leading-relaxed">
                {t(localAi ? "ai.legalBannerBodyLocal" : "ai.legalBannerBody")}
              </p>
            </div>
            <button
              type="button"
              className="shrink-0 rounded-md bg-amber-950 px-2 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-900"
              onClick={dismissLegalBanner}
            >
              {t("ai.legalBannerDismiss")}
            </button>
          </div>
        </div>
      )}

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {messages.length === 0 && !busy && (
          <div className="rounded-md bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
            {t("ai.empty")}
          </div>
        )}
        {messages.map((m) => {
          const spoken = m.form ? clarificationVisibleReply(m.content, m.form) : m.content;
          return (
            <div
              key={m.id}
              className={[
                "rounded-lg px-2.5 py-2 text-sm leading-relaxed",
                m.role === "user"
                  ? "ml-auto max-w-[95%] bg-teal-800 text-white"
                  : m.form
                    ? "mr-auto w-full border border-slate-100 bg-slate-50 text-slate-800"
                    : "mr-auto max-w-[95%] border border-slate-100 bg-slate-50 text-slate-800",
              ].join(" ")}
            >
              {spoken ? <p className="whitespace-pre-wrap">{spoken}</p> : null}
              {m.form ? (
                <div className={spoken ? "mt-2" : undefined}>
                  <ClarificationFormCard
                    form={m.form}
                    response={m.formResponse}
                    disabled={busy}
                    onSubmit={(answers) => onSubmitForm(m.id, answers)}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
        {busy && (
          <div className="mr-auto flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2 text-xs text-slate-500">
            <Spinner className="h-3.5 w-3.5" />
            {t("ai.working")}
          </div>
        )}
      </div>

      {error && (
        <div className="border-t border-red-100 bg-red-50 px-3 py-2 text-xs text-red-800">
          <div className="flex items-start justify-between gap-2">
            <p className="leading-relaxed">{error}</p>
            <button
              type="button"
              className="shrink-0 text-red-700 underline"
              onClick={onClearError}
            >
              {t("ai.dismiss")}
            </button>
          </div>
        </div>
      )}

      {hasPending && (
        <div className="flex gap-2 border-t border-teal-100 bg-teal-50/60 px-2.5 py-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="flex-1"
            disabled={busy}
            onClick={onKeepAll}
          >
            {t("ai.keepAll")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            disabled={busy}
            onClick={onUndoAll}
          >
            {t("ai.undoAll")}
          </Button>
        </div>
      )}

      <form
        onSubmit={submit}
        className="border-t border-slate-100 bg-white p-2.5"
      >
        <div className="flex items-end gap-1.5">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            disabled={busy}
            placeholder={t("ai.placeholder")}
            className="min-h-[2.5rem] flex-1 resize-none rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-700/40 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:opacity-60"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={busy || !draft.trim()}
            className="h-9 w-9 shrink-0 !px-0"
            aria-label={t("ai.send")}
          >
            <SendIcon className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mt-1.5 text-[10px] text-slate-400">
          {t("ai.hint")}
        </p>
      </form>
    </aside>
  );
}
