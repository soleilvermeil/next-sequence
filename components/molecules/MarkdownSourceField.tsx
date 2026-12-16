"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import {
  tokenizeMarkdown,
  type MdSpan,
} from "@/lib/markdown-decorations";

function spanClass(span: MdSpan): string {
  if (span.marker) return "text-slate-400/50";
  const classes: string[] = [];
  if (span.code) {
    classes.push("bg-slate-100 text-slate-800");
  } else if (span.heading === 1) {
    classes.push("text-teal-900");
  } else if (span.heading === 2) {
    classes.push("text-teal-800");
  } else if (span.heading >= 3) {
    classes.push("text-teal-700");
  } else if (span.link) {
    classes.push("text-teal-700 underline decoration-teal-700/40 underline-offset-2");
  } else if (span.quote) {
    classes.push("text-slate-600");
  }
  if (span.bold || span.heading > 0) classes.push("font-bold");
  if (span.italic || span.quote) classes.push("italic");
  if (span.strike) classes.push("line-through decoration-slate-400");
  return classes.join(" ");
}

const fieldText =
  "m-0 box-border w-full border-0 px-2.5 py-2 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words";

export function MarkdownSourceField({
  id,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLPreElement>(null);
  const spans = useMemo(() => tokenizeMarkdown(value), [value]);

  useLayoutEffect(() => {
    const area = areaRef.current;
    const mirror = mirrorRef.current;
    if (!area || !mirror) return;

    const sync = () => {
      mirror.style.width = `${area.clientWidth}px`;
      mirror.style.height = `${area.clientHeight}px`;
      mirror.scrollTop = area.scrollTop;
      mirror.scrollLeft = area.scrollLeft;
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(area);
    area.addEventListener("scroll", sync);
    return () => {
      observer.disconnect();
      area.removeEventListener("scroll", sync);
    };
  }, [value]);

  return (
    <div className="relative mt-1.5 overflow-hidden rounded-md border border-slate-200 bg-white focus-within:border-teal-700/40 focus-within:ring-2 focus-within:ring-teal-700/15">
      <pre
        ref={mirrorRef}
        aria-hidden
        data-md-mirror
        className={`${fieldText} pointer-events-none absolute top-0 left-0 overflow-auto text-slate-800 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        {spans.map((span, index) => (
          <span key={index} className={spanClass(span)}>
            {span.text}
          </span>
        ))}
        {"\n"}
      </pre>
      <textarea
        ref={areaRef}
        id={id}
        value={value}
        rows={12}
        placeholder={placeholder}
        spellCheck
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldText} relative block min-h-64 resize-y bg-transparent text-transparent caret-slate-900 outline-none placeholder:text-slate-400 selection:bg-teal-800/15 selection:text-transparent`}
      />
    </div>
  );
}
