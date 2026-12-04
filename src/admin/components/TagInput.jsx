import { useState } from "react";
import { Plus, X } from "lucide-react";

export const TagInput = ({
  label,
  values = [],
  onChange,
  placeholder = "Type and press Enter...",
}) => {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!values.includes(trimmed)) {
      onChange?.([...(values || []), trimmed]);
    }
    setDraft("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium">{label}</label>}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3.5 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 text-sm font-medium inline-flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>
      {values && values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border text-xs"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange?.(values.filter((_, i) => i !== idx))}
                className="text-muted-foreground hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
