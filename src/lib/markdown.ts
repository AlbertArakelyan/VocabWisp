// Text changes behind the formatting buttons of MarkdownEditor.

export interface ITextEdit {
  // The range of the old text to replace, and what to put there.
  start: number;
  end: number;
  text: string;
  // What to select afterwards, as positions in the new text.
  selectionStart: number;
  selectionEnd: number;
}

const LINE_PARTS = /^(\s*(?:(?:[-+*]|\d+\.)\s+)?)(.*?)(\s*)$/;
const BULLET = /^(\s*)[-+*]\s+/;

const BOLD = 2;
const ITALIC = 1;

/** How many asterisks wrap the text: 1 is italic, 2 is bold, 3 is both. */
const countAsterisks = (text: string): number => {
  const leading = text.match(/^\*+/)?.[0].length ?? 0;
  const trailing = text.match(/\*+$/)?.[0].length ?? 0;
  return Math.min(leading, trailing, Math.floor(text.length / 2));
};

/** Wraps each selected line in asterisks, or unwraps them if all lines have them. */
const toggleAsterisks = (value: string, from: number, to: number, size: number): ITextEdit => {
  let start = from;
  let end = to;
  while (start > 0 && value[start - 1] === "*" && value[end] === "*") {
    start--;
    end++;
  }

  const isWrapped = (text: string) => {
    const count = countAsterisks(text);
    return size === BOLD ? count >= BOLD : count % 2 === 1;
  };

  // List markers and outer spaces stay outside, or Markdown ignores the asterisks.
  const lines = value
    .slice(start, end)
    .split("\n")
    .map((line) => {
      const [, prefix, text, suffix] = line.match(LINE_PARTS) ?? ["", "", line, ""];
      return { prefix, text, suffix };
    });
  const isSingle = lines.length === 1;
  const filled = lines.filter((line) => isSingle || line.text);
  const remove = filled.every((line) => isWrapped(line.text));

  for (const line of filled) {
    if (remove) line.text = line.text.slice(size, line.text.length - size);
    else if (!isWrapped(line.text)) {
      const marker = "*".repeat(size);
      line.text = marker + line.text + marker;
    }
  }

  const text = lines.map((line) => line.prefix + line.text + line.suffix).join("\n");
  if (!isSingle) {
    return { start, end, text, selectionStart: start, selectionEnd: start + text.length };
  }

  // Only the words are selected, so typing replaces them and keeps the formatting.
  const [line] = lines;
  const count = countAsterisks(line.text);
  const textStart = start + line.prefix.length;
  return {
    start,
    end,
    text,
    selectionStart: textStart + count,
    selectionEnd: textStart + line.text.length - count,
  };
};

export const toggleBold = (value: string, start: number, end: number): ITextEdit =>
  toggleAsterisks(value, start, end, BOLD);

export const toggleItalic = (value: string, start: number, end: number): ITextEdit =>
  toggleAsterisks(value, start, end, ITALIC);

/** Makes the lines touched by the selection list items, or plain if they all are items. */
export const toggleList = (value: string, from: number, to: number): ITextEdit => {
  // At 0 there is nothing before, and lastIndexOf would still look at the first character.
  const start = from === 0 ? 0 : value.lastIndexOf("\n", from - 1) + 1;
  const nextBreak = value.indexOf("\n", to);
  const end = nextBreak === -1 ? value.length : nextBreak;

  const lines = value.slice(start, end).split("\n");
  const isSingle = lines.length === 1;
  const isFilled = (line: string) => isSingle || line.trim() !== "";
  const remove = lines.filter(isFilled).every((line) => BULLET.test(line));

  const text = lines
    .map((line) => {
      if (!isFilled(line)) return line;
      if (remove) return line.replace(BULLET, "$1");
      return BULLET.test(line) ? line : `- ${line}`;
    })
    .join("\n");

  const newEnd = start + text.length;
  return { start, end, text, selectionStart: isSingle ? newEnd : start, selectionEnd: newEnd };
};
