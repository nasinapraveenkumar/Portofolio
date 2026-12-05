import { X } from "lucide-react";

export const AdminModal = ({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-2xl",
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className={`admin-panel w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between px-5 py-4 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]">
          <div>
            <h3 className="text-base font-semibold text-[var(--adm-text)]">{title}</h3>
            {subtitle && (
              <p className="text-xs text-[var(--adm-text-muted)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-panel)]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto admin-scroll space-y-4">{children}</div>
      </div>
    </div>
  );
};
