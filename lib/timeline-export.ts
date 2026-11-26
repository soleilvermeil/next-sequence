import type { SequenceState } from "./types";
import type { NamedActivityType } from "./activity-types";
import { ACTIVITY_TYPE_OPTIONS } from "./activity-types";
import {
  activityTypeLabel,
  getActiveLocale,
  tFor,
  type AppLocale,
} from "@/lib/i18n";
import { formatDurationShort } from "./time";
import { totalDurationMinutes } from "./sequence";
import {
  paintTimelinePattern,
  timelineLabelColor,
  timelinePatternFor,
  TIMELINE_BORDER,
  TIMELINE_SLATE,
  TIMELINE_TEAL_DARK,
  TIMELINE_WHITE,
} from "./timeline-styles";

function safeFilename(title: string): string {
  return title.replace(/[^\w\s-]/g, "").trim() || "lesson-timeline";
}

function truncate(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

/** Keep start and end of long labels (e.g. activity names in the list). */
function truncateMiddle(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (maxWidth <= 0) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  if (ctx.measureText("…").width > maxWidth) return "…";

  let best = "…";
  let lo = 0;
  let hi = text.length;
  while (lo <= hi) {
    const keep = (lo + hi) >> 1;
    const left = Math.ceil(keep / 2);
    const right = Math.floor(keep / 2);
    const candidate =
      text.slice(0, left) + "…" + (right > 0 ? text.slice(-right) : "");
    if (ctx.measureText(candidate).width <= maxWidth) {
      best = candidate;
      lo = keep + 1;
    } else {
      hi = keep - 1;
    }
  }
  return best;
}

/**
 * Export a proportional timeline as a PNG image.
 * Segment widths follow activity durations; fills follow the modality color code.
 */
/**
 * Build the timeline canvas (CSS pixel size = logical width/height).
 * Used by PNG export; useful for previews/tests as well.
 */
export function buildTimelineCanvas(
  state: SequenceState,
  locale: AppLocale = getActiveLocale(),
): HTMLCanvasElement {
  const t = tFor(locale);
  const total = totalDurationMinutes(state.rows);
  if (total <= 0) {
    throw new Error(t("timeline.noDuration"));
  }

  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
  const width = 1400;
  const marginX = 48;
  const barY = 120;
  const barH = 96;
  const barW = width - marginX * 2;
  const legendY = barY + barH + 72;
  const legendRowH = 28;
  const legendRows = Math.ceil((ACTIVITY_TYPE_OPTIONS.length + 1) / 2);
  const listY = legendY + legendRows * legendRowH + 48;
  const listRowH = 26;
  const height = listY + state.rows.length * listRowH + 56;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(t("timeline.renderFailed"));
  ctx.scale(dpr, dpr);

  // Background
  ctx.fillStyle = "#f8fafb";
  ctx.fillRect(0, 0, width, height);

  const title = state.title.trim() || t("common.untitledLesson");
  ctx.fillStyle = TIMELINE_TEAL_DARK;
  ctx.font = "600 28px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(title, marginX, 48);

  ctx.fillStyle = TIMELINE_SLATE;
  ctx.font = "400 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(
    t("timeline.subtitle", {
      duration: formatDurationShort(total),
      count: state.rows.length,
    }),
    marginX,
    74,
  );

  // Timeline track outline
  ctx.fillStyle = TIMELINE_WHITE;
  roundRect(ctx, marginX, barY, barW, barH, 10);
  ctx.fill();
  ctx.strokeStyle = TIMELINE_BORDER;
  ctx.lineWidth = 1.5;
  roundRect(ctx, marginX, barY, barW, barH, 10);
  ctx.stroke();

  // Clip segments to rounded bar
  ctx.save();
  roundRect(ctx, marginX, barY, barW, barH, 10);
  ctx.clip();

  let cursor = marginX;
  state.rows.forEach((row, index) => {
    const duration = row.duration ?? 0;
    const widthPx = (duration / total) * barW;
    if (widthPx > 0) {
      const pattern = timelinePatternFor(row.activityType);
      paintTimelinePattern(ctx, pattern, cursor, barY, widthPx, barH);
      // Segment divider
      ctx.strokeStyle = "rgba(15, 63, 60, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cursor + widthPx, barY);
      ctx.lineTo(cursor + widthPx, barY + barH);
      ctx.stroke();

      if (widthPx > 36) {
        const label =
          (row.activityTitle ?? "").trim() ||
          row.activity.trim() ||
          t("common.activityN", { n: index + 1 });
        ctx.fillStyle = timelineLabelColor(pattern);
        ctx.font = "600 13px ui-sans-serif, system-ui, sans-serif";
        const text = truncate(ctx, label, widthPx - 16);
        ctx.fillText(text, cursor + 8, barY + barH / 2 + 5);
      }

      cursor += widthPx;
    }
  });
  ctx.restore();

  // Time axis ticks
  ctx.fillStyle = TIMELINE_SLATE;
  ctx.font = "500 12px ui-sans-serif, system-ui, sans-serif";
  const tickMinutes = niceTicks(total);
  for (const minute of tickMinutes) {
    const tx = marginX + (minute / total) * barW;
    ctx.strokeStyle = TIMELINE_BORDER;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, barY + barH);
    ctx.lineTo(tx, barY + barH + 8);
    ctx.stroke();
    const label = formatDurationShort(minute);
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = TIMELINE_SLATE;
    ctx.fillText(label, tx - tw / 2, barY + barH + 24);
  }

  // Legend
  ctx.fillStyle = TIMELINE_TEAL_DARK;
  ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(t("timeline.legend"), marginX, legendY - 16);

  const legendItems: { label: string; type: NamedActivityType | "" }[] = [
    ...ACTIVITY_TYPE_OPTIONS.map((type) => ({
      label: activityTypeLabel(type, locale),
      type,
    })),
    { label: t("timeline.unsetType"), type: "" as const },
  ];

  const colW = (width - marginX * 2) / 2;
  legendItems.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = marginX + col * colW;
    const ly = legendY + row * legendRowH;
    const sw = 36;
    const sh = 18;
    const pattern = timelinePatternFor(item.type);
    ctx.strokeStyle = TIMELINE_BORDER;
    ctx.lineWidth = 1;
    ctx.fillStyle = TIMELINE_WHITE;
    ctx.fillRect(lx, ly, sw, sh);
    paintTimelinePattern(ctx, pattern, lx, ly, sw, sh, "legend");
    ctx.strokeRect(lx, ly, sw, sh);
    ctx.fillStyle = TIMELINE_TEAL_DARK;
    ctx.font = "400 13px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(item.label, lx + sw + 10, ly + 14);
  });

  // Activity list
  ctx.fillStyle = TIMELINE_TEAL_DARK;
  ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(t("timeline.activities"), marginX, listY - 16);

  state.rows.forEach((row, index) => {
    const y = listY + index * listRowH;
    const pattern = timelinePatternFor(row.activityType);
    const sw = 22;
    const sh = 14;
    ctx.fillStyle = TIMELINE_WHITE;
    ctx.fillRect(marginX, y - 11, sw, sh);
    paintTimelinePattern(ctx, pattern, marginX, y - 11, sw, sh);
    ctx.strokeStyle = TIMELINE_BORDER;
    ctx.strokeRect(marginX, y - 11, sw, sh);

    const name =
      (row.activityTitle ?? "").trim() ||
      row.activity.trim() ||
      t("common.activityN", { n: index + 1 });
    const typeLabel = row.activityType
      ? activityTypeLabel(row.activityType, locale)
      : t("timeline.unsetType");
    const duration = formatDurationShort(row.duration ?? 0);

    ctx.fillStyle = TIMELINE_SLATE;
    ctx.font = "400 12px ui-sans-serif, system-ui, sans-serif";
    const meta = `${typeLabel} · ${duration}`;
    const metaW = ctx.measureText(meta).width;
    const metaX = width - marginX - metaW;
    ctx.fillText(meta, metaX, y);

    const prefix = `${index + 1}. `;
    ctx.fillStyle = TIMELINE_TEAL_DARK;
    ctx.font = "500 13px ui-sans-serif, system-ui, sans-serif";
    const prefixW = ctx.measureText(prefix).width;
    const nameMaxW = Math.max(24, metaX - 16 - (marginX + 32 + prefixW));
    const displayName = truncateMiddle(ctx, name, nameMaxW);
    ctx.fillText(`${prefix}${displayName}`, marginX + 32, y);
  });

  return canvas;
}

/**
 * Export a proportional timeline as a PNG image.
 * Segment widths follow activity durations; fills follow the modality color code.
 */
export function exportSequenceTimeline(
  state: SequenceState,
  locale: AppLocale = getActiveLocale(),
): void {
  const canvas = buildTimelineCanvas(state, locale);
  const title = state.title.trim() || tFor(locale)("common.untitledLesson");
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeFilename(title)}-timeline.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Choose readable tick marks along the timeline axis. */
function niceTicks(totalMinutes: number): number[] {
  if (totalMinutes <= 0) return [0];
  const candidates = [5, 10, 15, 20, 30, 45, 60, 90, 120];
  const targetCount = 5;
  let step = candidates[0];
  for (const c of candidates) {
    if (totalMinutes / c <= targetCount + 1) {
      step = c;
      break;
    }
    step = c;
  }
  const ticks: number[] = [0];
  for (let m = step; m < totalMinutes; m += step) ticks.push(m);
  if (ticks[ticks.length - 1] !== totalMinutes) ticks.push(totalMinutes);
  return ticks;
}
