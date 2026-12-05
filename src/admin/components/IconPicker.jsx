import { ICON_OPTIONS, getIconComponent } from "@/utils/iconMap";

export const IconPicker = ({ label = "Icon", value = "Code2", onChange }) => {
  const SelectedIcon = getIconComponent(value);

  return (
    <div>
      <label className="admin-label">{label}</label>
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-md bg-[var(--adm-surface)] border border-[var(--adm-border)] flex items-center justify-center flex-shrink-0">
          <SelectedIcon className="w-4 h-4 text-[var(--adm-accent)]" />
        </div>
        <select
          value={value || "Code2"}
          onChange={(e) => onChange?.(e.target.value)}
          className="admin-input flex-1"
        >
          {ICON_OPTIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
