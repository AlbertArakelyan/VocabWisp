import { useId, useRef } from "react";
import { Bold, Italic, List } from "lucide-react";
import { ITextEdit, toggleBold, toggleItalic, toggleList } from "../../lib/markdown";
import { IconButton } from "../UI/IconButton";
import { Textarea } from "../UI/Textarea";
import { IMarkdownEditorProps } from "./types";

const FORMATS = [
  { label: "Bold", icon: Bold, toggle: toggleBold },
  { label: "Italic", icon: Italic, toggle: toggleItalic },
  { label: "List", icon: List, toggle: toggleList },
];

const MarkdownEditor = ({ label, value, onValueChange, placeholder }: IMarkdownEditorProps) => {
  const id = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyFormat = (
    toggle: (value: string, start: number, end: number) => ITextEdit
  ) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const edit = toggle(textarea.value, textarea.selectionStart, textarea.selectionEnd);
    textarea.focus();
    textarea.setSelectionRange(edit.start, edit.end);

    // Deprecated, but the only way to change the text and keep Ctrl+Z working.
    // It fires an input event, so `onChange` runs as if the user had typed.
    const isDone = edit.text
      ? document.execCommand("insertText", false, edit.text)
      : document.execCommand("delete");
    if (!isDone) {
      textarea.setRangeText(edit.text, edit.start, edit.end);
      onValueChange(textarea.value);
    }

    textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-end justify-between gap-2">
        <label htmlFor={id} className="text-caption font-bold text-fg-dim">
          {label}
        </label>
        <div role="group" aria-label="Formatting" data-density="compact" className="flex gap-1">
          {FORMATS.map((format) => (
            <IconButton
              key={format.label}
              icon={format.icon}
              label={format.label}
              onClick={() => applyFormat(format.toggle)}
            />
          ))}
        </div>
      </div>
      <Textarea
        ref={textareaRef}
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
      />
    </div>
  );
};

export default MarkdownEditor;
