import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { adminApi } from "@/services/api";
import { applySiteSettings } from "@/utils/themeManager";
import { useToast } from "../components/ToastContext";
import { PageHeader, SettingsRow } from "../components/SettingsLayout";

export const AppearanceManager = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getSettings();
        setSettings(res.data);
      } catch (err) {
        toast.error(err.message || "Failed to load appearance settings");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const normalizedSections = (settings.sections || []).map((s, idx) => ({
        ...s,
        order: idx,
      }));
      const normalizedNav = (settings.navigationLinks || []).map((n, idx) => ({
        ...n,
        order: idx,
      }));
      const payload = {
        appearance: settings.appearance,
        sections: normalizedSections,
        navigationLinks: normalizedNav,
        footer: settings.footer,
      };
      const res = await adminApi.updateSettings(payload);
      setSettings(res.data);
      applySiteSettings(res.data);
      toast.success("Appearance, section order, and navigation saved");
    } catch (err) {
      toast.error(err.message || "Failed to save appearance settings");
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = () => {
    setSettings((prev) => ({
      ...prev,
      appearance: {
        theme: "dark",
        primaryColor: "#C6FF4D",
        secondaryColor: "#121519",
        accentColor: "#C6FF4D",
        fontFamily: "Inter",
        serifFont: "Space Grotesk",
        backgroundStyle: "particles",
        animationsEnabled: true,
      },
    }));
    toast.info("Restored original theme defaults (click Save to apply)");
  };

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    const list = [...(settings.sections || [])];
    if (target < 0 || target >= list.length) return;
    const [item] = list.splice(idx, 1);
    list.splice(target, 0, item);
    setSettings({ ...settings, sections: list });
  };

  const handleSectionDrop = (dropIdx) => {
    if (dragIdx === null || dragIdx === dropIdx) {
      setDragIdx(null);
      return;
    }
    const list = [...(settings.sections || [])];
    const [moved] = list.splice(dragIdx, 1);
    list.splice(dropIdx, 0, moved);
    setDragIdx(null);
    setSettings({ ...settings, sections: list });
  };

  if (loading || !settings) {
    return <div className="admin-panel h-64 animate-pulse" />;
  }

  const ap = settings.appearance || {};
  const sections = [...(settings.sections || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  const navLinks = settings.navigationLinks || [];
  const footer = settings.footer || { brandText: "NPK", copyrightText: "", links: [] };

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Appearance & Layout"
        description="Customize public portfolio colors, typography, section visibility, drag-and-drop ordering, navbar, and footer."
        actions={
          <>
            <button
              type="button"
              onClick={resetDefaults}
              className="admin-btn-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset defaults
            </button>
            <button type="submit" disabled={saving} className="admin-btn-primary">
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving…" : "Save appearance"}
            </button>
          </>
        }
      />

      <div>
        <SettingsRow
          title="Theme & Color Palette"
          description="Applies directly to the public portfolio while preserving its responsive layout."
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="admin-label">Theme Mode</label>
              <select
                value={ap.theme || "dark"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, theme: e.target.value },
                  })
                }
                className="admin-input"
              >
                <option value="dark">Dark (Default)</option>
                <option value="light">Light</option>
              </select>
            </div>

            {[
              { key: "primaryColor", label: "Primary Color", fallback: "#C6FF4D" },
              { key: "secondaryColor", label: "Secondary Color", fallback: "#121519" },
              { key: "accentColor", label: "Accent Color", fallback: "#C6FF4D" },
            ].map((c) => (
              <div key={c.key}>
                <label className="admin-label">{c.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={ap[c.key] || c.fallback}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        appearance: { ...ap, [c.key]: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded border border-[var(--adm-border)] bg-transparent cursor-pointer flex-shrink-0"
                  />
                  <input
                    type="text"
                    value={ap[c.key] || c.fallback}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        appearance: { ...ap, [c.key]: e.target.value },
                      })
                    }
                    className="admin-input text-xs font-mono"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-1">
            <div>
              <label className="admin-label">Body Font</label>
              <select
                value={ap.fontFamily || "Inter"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, fontFamily: e.target.value },
                  })
                }
                className="admin-input"
              >
                <option value="Inter">Inter (Default)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Space Grotesk">Space Grotesk</option>
              </select>
            </div>

            <div>
              <label className="admin-label">Background Style</label>
              <select
                value={ap.backgroundStyle || "particles"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, backgroundStyle: e.target.value },
                  })
                }
                className="admin-input"
              >
                <option value="particles">Swiss Architectural Grid (Default)</option>
                <option value="grid">Subtle Grid</option>
                <option value="gradient">Clean Dark</option>
                <option value="minimal">Minimal Solid</option>
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ap.animationsEnabled !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      appearance: { ...ap, animationsEnabled: e.target.checked },
                    })
                  }
                  className="accent-[#C6FF4D]"
                />
                Enable motion &amp; fade animations
              </label>
            </div>
          </div>
        </SettingsRow>

        <SettingsRow
          title="Section Ordering & Visibility"
          description="Drag rows or use arrows to reorder portfolio sections, and toggle which sections appear publicly."
        >
          <div className="rounded-md border border-[var(--adm-border)] overflow-hidden divide-y divide-[var(--adm-border)] bg-[var(--adm-bg)]">
            {sections.map((sec, idx) => (
              <div
                key={sec.key}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleSectionDrop(idx)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--adm-surface)] ${
                  dragIdx === idx ? "opacity-50" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="w-4 h-4 text-[var(--adm-text-subtle)] cursor-grab flex-shrink-0" />
                  <span className="text-xs font-mono tabular-nums text-[var(--adm-text-subtle)] w-5">
                    {idx + 1}.
                  </span>
                  <span className="text-sm font-medium text-[var(--adm-text)]">
                    {sec.label}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--adm-text-subtle)]">
                    #{sec.key}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[var(--adm-text-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.enabled !== false}
                      onChange={(e) => {
                        const updated = sections.map((s) =>
                          s.key === sec.key ? { ...s, enabled: e.target.checked } : s
                        );
                        setSettings({ ...settings, sections: updated });
                      }}
                      className="accent-[#C6FF4D]"
                    />
                    <span className="w-12">
                      {sec.enabled !== false ? "Visible" : "Hidden"}
                    </span>
                  </label>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      className="p-1 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:opacity-25"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      className="p-1 rounded text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:opacity-25"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SettingsRow>

        <SettingsRow
          title="Navbar & Footer"
          description="Configure top navigation anchor links and footer branding."
        >
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Navbar Links</span>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      navigationLinks: [
                        ...navLinks,
                        { label: "New Link", href: "#about", enabled: true },
                      ],
                    })
                  }
                  className="admin-btn-secondary text-xs py-1 px-2"
                >
                  <Plus className="w-3 h-3" /> Add link
                </button>
              </div>
              <div className="space-y-2">
                {navLinks.map((link, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) => {
                        const next = [...navLinks];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSettings({ ...settings, navigationLinks: next });
                      }}
                      className="admin-input w-28 text-xs py-1.5"
                    />
                    <input
                      type="text"
                      placeholder="#section"
                      value={link.href}
                      onChange={(e) => {
                        const next = [...navLinks];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setSettings({ ...settings, navigationLinks: next });
                      }}
                      className="admin-input flex-1 text-xs py-1.5"
                    />
                    <input
                      type="checkbox"
                      checked={link.enabled !== false}
                      onChange={(e) => {
                        const next = [...navLinks];
                        next[idx] = { ...next[idx], enabled: e.target.checked };
                        setSettings({ ...settings, navigationLinks: next });
                      }}
                      title="Enabled"
                      className="accent-[#C6FF4D]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          navigationLinks: navLinks.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="admin-label">Footer Brand</label>
                  <input
                    type="text"
                    value={footer.brandText || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        footer: { ...footer, brandText: e.target.value },
                      })
                    }
                    className="admin-input text-xs py-1.5"
                  />
                </div>
                <div>
                  <label className="admin-label">Copyright Text</label>
                  <input
                    type="text"
                    value={footer.copyrightText || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        footer: { ...footer, copyrightText: e.target.value },
                      })
                    }
                    className="admin-input text-xs py-1.5"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium">Footer Links</span>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      footer: {
                        ...footer,
                        links: [...(footer.links || []), { label: "Link", href: "#contact" }],
                      },
                    })
                  }
                  className="admin-btn-secondary text-xs py-1 px-2"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {(footer.links || []).map((l, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={l.label}
                      onChange={(e) => {
                        const next = [...(footer.links || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSettings({ ...settings, footer: { ...footer, links: next } });
                      }}
                      className="admin-input w-28 text-xs py-1.5"
                    />
                    <input
                      type="text"
                      value={l.href}
                      onChange={(e) => {
                        const next = [...(footer.links || [])];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setSettings({ ...settings, footer: { ...footer, links: next } });
                      }}
                      className="admin-input flex-1 text-xs py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          footer: {
                            ...footer,
                            links: (footer.links || []).filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SettingsRow>
      </div>
    </form>
  );
};
