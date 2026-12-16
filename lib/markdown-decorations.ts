/** Inline markdown decorations. Markers stay in the text so the source still lines up. */

export type MdStyle = {
  marker: boolean;
  bold: boolean;
  italic: boolean;
  strike: boolean;
  code: boolean;
  heading: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  link: boolean;
  quote: boolean;
};

export type MdSpan = MdStyle & { text: string };

const PLAIN: MdStyle = {
  marker: false,
  bold: false,
  italic: false,
  strike: false,
  code: false,
  heading: 0,
  link: false,
  quote: false,
};

const SPECIAL = new Set(["\\", "`", "*", "_", "~", "["]);

function sameStyle(a: MdStyle, b: MdStyle): boolean {
  return (
    a.marker === b.marker &&
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.strike === b.strike &&
    a.code === b.code &&
    a.heading === b.heading &&
    a.link === b.link &&
    a.quote === b.quote
  );
}

function emit(out: MdSpan[], text: string, style: MdStyle) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && sameStyle(last, style)) {
    last.text += text;
    return;
  }
  out.push({ ...style, text });
}

function markerStyle(base: MdStyle): MdStyle {
  return { ...base, marker: true, bold: false, italic: false, strike: false, link: false };
}

function isWord(char: string | undefined): boolean {
  return !!char && /[\p{L}\p{N}_]/u.test(char);
}

type InlineMatch = {
  length: number;
  kind: "code" | "bold" | "italic" | "strike" | "link";
  inner: string;
  open: string;
  close: string;
  url?: string;
};

function matchDelim(
  text: string,
  index: number,
  delim: string,
  wordBound: boolean,
): { inner: string; length: number } | null {
  if (!text.startsWith(delim, index)) return null;
  if (wordBound && isWord(text[index - 1])) return null;
  const start = index + delim.length;
  if (start >= text.length || /\s/.test(text[start])) return null;
  for (let j = start; j < text.length; j++) {
    if (!text.startsWith(delim, j)) continue;
    if (j === start || /\s/.test(text[j - 1])) continue;
    if (delim === "*" && text[j + 1] === "*") continue;
    if (delim === "_" && text[j + 1] === "_") continue;
    if (wordBound && isWord(text[j + delim.length])) continue;
    return { inner: text.slice(start, j), length: j + delim.length - index };
  }
  return null;
}

function matchCode(text: string, index: number): InlineMatch | null {
  if (text[index] !== "`") return null;
  const close = text.indexOf("`", index + 1);
  if (close <= index + 1) return null;
  return {
    kind: "code",
    inner: text.slice(index + 1, close),
    open: "`",
    close: "`",
    length: close + 1 - index,
  };
}

function matchLink(text: string, index: number): InlineMatch | null {
  if (text[index] !== "[") return null;
  const labelEnd = text.indexOf("]", index + 1);
  if (labelEnd < 0 || text[labelEnd + 1] !== "(") return null;
  const urlEnd = text.indexOf(")", labelEnd + 2);
  if (urlEnd < 0) return null;
  const inner = text.slice(index + 1, labelEnd);
  const url = text.slice(labelEnd + 2, urlEnd);
  if (!inner || !url || /\s/.test(url)) return null;
  return { kind: "link", inner, url, open: "[", close: ")", length: urlEnd + 1 - index };
}

function matchAt(text: string, index: number): InlineMatch | null {
  const code = matchCode(text, index);
  if (code) return code;

  const tripleStar = matchDelim(text, index, "***", false);
  if (tripleStar) {
    return { kind: "bold", inner: tripleStar.inner, open: "***", close: "***", length: tripleStar.length };
  }
  const tripleUnder = matchDelim(text, index, "___", true);
  if (tripleUnder) {
    return { kind: "bold", inner: tripleUnder.inner, open: "___", close: "___", length: tripleUnder.length };
  }
  const stars = matchDelim(text, index, "**", false);
  if (stars) return { kind: "bold", inner: stars.inner, open: "**", close: "**", length: stars.length };
  const unders = matchDelim(text, index, "__", true);
  if (unders) return { kind: "bold", inner: unders.inner, open: "__", close: "__", length: unders.length };

  const strike = matchDelim(text, index, "~~", false);
  if (strike) return { kind: "strike", inner: strike.inner, open: "~~", close: "~~", length: strike.length };

  const star = matchDelim(text, index, "*", false);
  if (star) return { kind: "italic", inner: star.inner, open: "*", close: "*", length: star.length };
  const under = matchDelim(text, index, "_", true);
  if (under) return { kind: "italic", inner: under.inner, open: "_", close: "_", length: under.length };

  return matchLink(text, index);
}

function merge(base: MdStyle, kind: InlineMatch["kind"]): MdStyle {
  if (kind === "bold") return { ...base, bold: true };
  if (kind === "italic") return { ...base, italic: true };
  if (kind === "strike") return { ...base, strike: true };
  if (kind === "link") return { ...base, link: true };
  return base;
}

function parseInline(text: string, base: MdStyle, out: MdSpan[]) {
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === "\\" && index + 1 < text.length && /[\\`*_{}[\]()#+\-.!>]/.test(text[index + 1])) {
      emit(out, "\\", markerStyle(base));
      emit(out, text[index + 1], base);
      index += 2;
      continue;
    }
    if (!SPECIAL.has(char)) {
      let end = index + 1;
      while (end < text.length && !SPECIAL.has(text[end])) end += 1;
      emit(out, text.slice(index, end), base);
      index = end;
      continue;
    }
    const found = matchAt(text, index);
    if (!found) {
      emit(out, char, base);
      index += 1;
      continue;
    }
    if (found.kind === "code") {
      emit(out, "`", { ...PLAIN, marker: true });
      emit(out, found.inner, { ...PLAIN, code: true });
      emit(out, "`", { ...PLAIN, marker: true });
    } else if (found.kind === "link") {
      emit(out, "[", markerStyle(base));
      parseInline(found.inner, merge(base, "link"), out);
      emit(out, "](", markerStyle(base));
      emit(out, found.url ?? "", markerStyle(base));
      emit(out, ")", markerStyle(base));
    } else if (found.open === "***" || found.open === "___") {
      emit(out, found.open, markerStyle(base));
      parseInline(found.inner, { ...base, bold: true, italic: true }, out);
      emit(out, found.close, markerStyle(base));
    } else {
      emit(out, found.open, markerStyle(base));
      parseInline(found.inner, merge(base, found.kind), out);
      emit(out, found.close, markerStyle(base));
    }
    index += found.length;
  }
}

function isFenceLine(line: string): boolean {
  return /^ {0,3}```/.test(line);
}

function parseLine(line: string, out: MdSpan[]) {
  const heading = /^(#{1,6})([ \t]+)(.*)$/.exec(line);
  if (heading) {
    const level = heading[1].length as 1 | 2 | 3 | 4 | 5 | 6;
    emit(out, heading[1], markerStyle(PLAIN));
    emit(out, heading[2], PLAIN);
    parseInline(heading[3], { ...PLAIN, heading: level, bold: true }, out);
    return;
  }

  if (/^(?:-{3,}|\*{3,}|_{3,})[ \t]*$/.test(line)) {
    emit(out, line, markerStyle(PLAIN));
    return;
  }

  const quote = /^(>+)([ \t]+)(.*)$/.exec(line);
  if (quote) {
    emit(out, quote[1] + quote[2], markerStyle(PLAIN));
    parseInline(quote[3], { ...PLAIN, quote: true, italic: true }, out);
    return;
  }

  const list = /^([ \t]*)([-+*]|\d+\.)([ \t]+)(.*)$/.exec(line);
  if (list) {
    emit(out, list[1] + list[2] + list[3], markerStyle(PLAIN));
    parseInline(list[4], PLAIN, out);
    return;
  }

  parseInline(line, PLAIN, out);
}

export function tokenizeMarkdown(source: string): MdSpan[] {
  const out: MdSpan[] = [];
  const lines = source.split("\n");
  let fence = false;
  lines.forEach((line, index) => {
    if (isFenceLine(line)) {
      fence = !fence;
      emit(out, line, markerStyle(PLAIN));
    } else if (fence) {
      emit(out, line, { ...PLAIN, code: true });
    } else {
      parseLine(line, out);
    }
    if (index < lines.length - 1) emit(out, "\n", PLAIN);
  });
  return out;
}
