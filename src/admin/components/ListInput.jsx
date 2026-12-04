import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

export const ListInput = ({
  label,
  values = [],
  onChange,
  placeholder = "Add item...",
}) => {
  const [draft, setDraft] = useState("");

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange?.([...(values || []), trimmed]);
    setDraft("");
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium">{label}</label>}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
        />
        <button
          type="button"
          onClick={addItem}
          className="px-3.5 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary/25 text-sm font-medium inline-flex items-center gap-1"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
      {values && values.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {values.map((item, idx) => (
            <li
              key={idx}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface border border-border text-xs"
            >
              <span className="flex-1">{item}</span>
              <button
                type="button"
                onClick={() => onChange?.(values.filter((_, i) => i !== idx))}
                className="text-muted-foreground hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
