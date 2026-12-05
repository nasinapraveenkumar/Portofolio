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
      {label && <label className="admin-label mb-0">{label}</label>}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="admin-input flex-1"
        />
        <button
          type="button"
          onClick={addTag}
          className="admin-btn-secondary px-3"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
      {values && values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {values.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--adm-surface)] border border-[var(--adm-border)] text-xs text-[var(--adm-text)]"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange?.(values.filter((_, i) => i !== idx))}
                className="text-[var(--adm-text-muted)] hover:text-red-400"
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
