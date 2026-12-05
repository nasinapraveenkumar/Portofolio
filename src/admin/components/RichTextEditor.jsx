import { useEffect, useRef } from "react";
import {
  Bold,
  Code,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline,
} from "lucide-react";

export const RichTextEditor = ({
  value = "",
  onChange,
  placeholder = "Write description...",
  minHeight = "130px",
}) => {
  const editorRef = useRef(null);
  const lastHtmlRef = useRef(value);

  useEffect(() => {
    if (editorRef.current && value !== lastHtmlRef.current) {
      editorRef.current.innerHTML = value || "";
      lastHtmlRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || "")) {
      editorRef.current.innerHTML = value || "";
    }
  }, []);

  const emitChange = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastHtmlRef.current = html;
    onChange?.(html === "<br>" ? "" : html);
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const insertLink = () => {
    const url = window.prompt("Enter URL (https://...):");
    if (url) {
      exec("createLink", url);
    }
  };

  const toolbarButtons = [
    { icon: Bold, title: "Bold", action: () => exec("bold") },
    { icon: Italic, title: "Italic", action: () => exec("italic") },
    { icon: Underline, title: "Underline", action: () => exec("underline") },
    { icon: Heading3, title: "Subheading", action: () => exec("formatBlock", "<h3>") },
    { icon: List, title: "Bullet List", action: () => exec("insertUnorderedList") },
    { icon: ListOrdered, title: "Numbered List", action: () => exec("insertOrderedList") },
    { icon: Quote, title: "Quote", action: () => exec("formatBlock", "<blockquote>") },
    { icon: Code, title: "Code Block", action: () => exec("formatBlock", "<pre>") },
    { icon: Link2, title: "Insert Link", action: insertLink },
    { icon: RemoveFormatting, title: "Clear Formatting", action: () => exec("removeFormat") },
  ];

  return (
    <div className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] overflow-hidden focus-within:border-[var(--adm-accent)] transition-colors">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]">
        {toolbarButtons.map((btn, i) => (
          <button
            key={i}
            type="button"
            title={btn.title}
            onMouseDown={(e) => {
              e.preventDefault();
              btn.action();
            }}
            className="p-1.5 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] transition-colors"
          >
            <btn.icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={emitChange}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className="p-3 text-sm outline-none rich-text-content empty:before:content-[attr(data-placeholder)] empty:before:text-[var(--adm-text-subtle)]"
      />
    </div>
  );
};
