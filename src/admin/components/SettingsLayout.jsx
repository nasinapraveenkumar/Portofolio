export const PageHeader = ({ title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--adm-border)]">
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-[var(--adm-text)]">
        {title}
      </h2>
      {description && (
        <p className="text-xs text-[var(--adm-text-muted)] mt-1">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const SettingsRow = ({ title, description, children }) => (
  <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 py-6 border-b border-[var(--adm-border)] last:border-b-0">
    <div className="space-y-1">
      <h3 className="text-sm font-medium text-[var(--adm-text)]">{title}</h3>
      {description && (
        <p className="text-xs text-[var(--adm-text-muted)] leading-relaxed">
          {description}
        </p>
      )}
    </div>
    <div className="admin-panel p-5 space-y-4">{children}</div>
  </div>
);
