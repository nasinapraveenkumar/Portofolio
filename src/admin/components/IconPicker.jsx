import { ICON_OPTIONS, getIconComponent } from "@/utils/iconMap";

export const IconPicker = ({ label = "Icon", value = "Code2", onChange }) => {
  const SelectedIcon = getIconComponent(value);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
          <SelectedIcon className="w-5 h-5 text-primary" />
        </div>
        <select
          value={value || "Code2"}
          onChange={(e) => onChange?.(e.target.value)}
          className="flex-1 px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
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
