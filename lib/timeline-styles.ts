import type { ActivityType, NamedActivityType } from "@/lib/activity-types";

/** Brand teal used for “institutionalised” modalities. */
export const TIMELINE_TEAL = "#115e59";
export const TIMELINE_TEAL_DARK = "#0f3f3c";
export const TIMELINE_TEAL_MID = "#0f766e";
export const TIMELINE_GREEN = "#16a34a";
export const TIMELINE_WHITE = "#ffffff";
export const TIMELINE_GRAY = "#cbd5e1";
export const TIMELINE_SLATE = "#64748b";
export const TIMELINE_BORDER = "#94a3b8";

export type TimelineFillPattern =
  | "solidDarkTeal"
  | "tealWhiteDots"
  | "solidWhite"
  | "whiteGreenDots"
  | "whiteTealStripes"
  | "whiteGrayStripes"
  | "unknown";

export const ACTIVITY_TYPE_TIMELINE_PATTERN: Record<
  NamedActivityType,
  TimelineFillPattern
> = {
  "Teacher presentation": "solidDarkTeal",
  "Teacher questioning": "tealWhiteDots",
  "Individual work": "solidWhite",
  "Student presentation": "whiteGreenDots",
  "Whole-class discussion": "whiteTealStripes",
  "Collaborative group work": "whiteGrayStripes",
};

export function timelinePatternFor(
  type: ActivityType,
): TimelineFillPattern {
  if (!type) return "unknown";
  return ACTIVITY_TYPE_TIMELINE_PATTERN[type] ?? "unknown";
}

/** Text color that contrasts with the segment fill. */
export function timelineLabelColor(pattern: TimelineFillPattern): string {
  switch (pattern) {
    case "solidDarkTeal":
    case "tealWhiteDots":
      return TIMELINE_WHITE;
    default:
      return TIMELINE_TEAL_DARK;
  }
}

/**
 * Paint a modality pattern into a clipped rectangle on a 2D canvas.
 * - `bar`: sparser stripes / smaller dots for readable timeline segments
 * - `legend`: denser “exaggerated” patterns so tiny swatches stay recognizable
 */
export function paintTimelinePattern(
  ctx: CanvasRenderingContext2D,
  pattern: TimelineFillPattern,
  x: number,
  y: number,
  w: number,
  h: number,
  density: "bar" | "legend" = "bar",
): void {
  if (w <= 0 || h <= 0) return;

  const dense = density === "legend";
  const whiteDotR = dense ? 3.2 : 1.6;
  const whiteDotGap = dense ? 11 : 10;
  const greenDotR = dense ? 2.2 : 1.25;
  const greenDotGap = dense ? 10 : 9;
  const stripeSpacing = dense ? 7 : 16;
  const stripeThickness = dense ? 3.5 : 2.5;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  switch (pattern) {
    case "solidDarkTeal": {
      ctx.fillStyle = TIMELINE_TEAL_DARK;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case "tealWhiteDots": {
      ctx.fillStyle = TIMELINE_TEAL_MID;
      ctx.fillRect(x, y, w, h);
      paintDots(ctx, x, y, w, h, TIMELINE_WHITE, whiteDotR, whiteDotGap);
      break;
    }
    case "solidWhite": {
      ctx.fillStyle = TIMELINE_WHITE;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case "whiteGreenDots": {
      ctx.fillStyle = TIMELINE_WHITE;
      ctx.fillRect(x, y, w, h);
      paintDots(ctx, x, y, w, h, TIMELINE_GREEN, greenDotR, greenDotGap);
      break;
    }
    case "whiteTealStripes": {
      ctx.fillStyle = TIMELINE_WHITE;
      ctx.fillRect(x, y, w, h);
      paintDiagonalStripes(
        ctx,
        x,
        y,
        w,
        h,
        TIMELINE_TEAL_MID,
        stripeSpacing,
        stripeThickness,
      );
      break;
    }
    case "whiteGrayStripes": {
      ctx.fillStyle = TIMELINE_WHITE;
      ctx.fillRect(x, y, w, h);
      paintDiagonalStripes(
        ctx,
        x,
        y,
        w,
        h,
        TIMELINE_GRAY,
        stripeSpacing,
        stripeThickness,
      );
      break;
    }
    case "unknown":
    default: {
      ctx.fillStyle = TIMELINE_GRAY;
      ctx.fillRect(x, y, w, h);
      break;
    }
  }

  ctx.restore();
}

function paintDots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  radius: number,
  gap: number,
): void {
  ctx.fillStyle = color;
  const step = gap;
  for (let row = y + gap / 2; row < y + h; row += step) {
    const offset = Math.floor((row - y) / step) % 2 === 0 ? 0 : step / 2;
    for (let col = x + gap / 2 + offset; col < x + w; col += step) {
      ctx.beginPath();
      ctx.arc(col, row, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintDiagonalStripes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  spacing: number,
  thickness: number,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.lineCap = "butt";
  const pad = Math.max(w, h);
  for (let i = -pad; i < w + h + pad; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i - h, y + h);
    ctx.stroke();
  }
}
