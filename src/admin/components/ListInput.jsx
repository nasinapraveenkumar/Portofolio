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
      {label && <label className="admin-label mb-0">{label}</label>}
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
          className="admin-input flex-1"
        />
        <button
          type="button"
          onClick={addItem}
          className="admin-btn-secondary px-3"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      {values && values.length > 0 && (
        <ul className="divide-y divide-[var(--adm-border)] rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)]">
          {values.map((item, idx) => (
            <li
              key={idx}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <span className="flex-1 text-[var(--adm-text)]">{item}</span>
              <button
                type="button"
                onClick={() => onChange?.(values.filter((_, i) => i !== idx))}
                className="text-[var(--adm-text-muted)] hover:text-red-400"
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
