import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { adminApi } from "@/services/api";
import { applySiteSettings } from "@/utils/themeManager";
import { useToast } from "../components/ToastContext";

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
      toast.success("Website appearance, section order, and layout saved");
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
        primaryColor: "#20b2a6",
        secondaryColor: "#1f2830",
        accentColor: "#f5a623",
        fontFamily: "Inter",
        serifFont: "Playfair Display",
        backgroundStyle: "particles",
        animationsEnabled: true,
      },
    }));
    toast.info("Default theme colors & fonts restored (click Save to persist)");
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
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
  }

  const ap = settings.appearance || {};
  const sections = [...(settings.sections || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  const navLinks = settings.navigationLinks || [];
  const footer = settings.footer || { brandText: "NPK", copyrightText: "", links: [] };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Website Appearance &amp; Layout</h2>
          <p className="text-xs text-muted-foreground">
            Customize theme, colors, fonts, animations, drag-and-drop section ordering, navbar, and footer.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl glass text-xs hover:text-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Original Theme
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Appearance"}
          </button>
        </div>
      </div>

      {/* Theme, Colors, Fonts */}
      <div className="glass rounded-2xl p-6 border border-border space-y-5">
        <h3 className="font-semibold">Theme &amp; Typography</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Theme Mode</label>
            <select
              value={ap.theme || "dark"}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: { ...ap, theme: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Primary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={ap.primaryColor || "#20b2a6"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, primaryColor: e.target.value },
                  })
                }
                className="w-10 h-10 rounded-lg border border-border bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={ap.primaryColor || "#20b2a6"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, primaryColor: e.target.value },
                  })
                }
                className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Secondary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={ap.secondaryColor || "#1f2830"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, secondaryColor: e.target.value },
                  })
                }
                className="w-10 h-10 rounded-lg border border-border bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={ap.secondaryColor || "#1f2830"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, secondaryColor: e.target.value },
                  })
                }
                className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={ap.accentColor || "#f5a623"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, accentColor: e.target.value },
                  })
                }
                className="w-10 h-10 rounded-lg border border-border bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={ap.accentColor || "#f5a623"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, accentColor: e.target.value },
                  })
                }
                className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Body Font</label>
            <select
              value={ap.fontFamily || "Inter"}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: { ...ap, fontFamily: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none"
            >
              <option value="Inter">Inter (Default)</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Space Grotesk">Space Grotesk</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Background Style</label>
            <select
              value={ap.backgroundStyle || "particles"}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: { ...ap, backgroundStyle: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none"
            >
              <option value="particles">Floating Teal Particles (Default)</option>
              <option value="grid">Subtle Grid</option>
              <option value="gradient">Clean Gradient</option>
              <option value="minimal">Minimal Solid</option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={ap.animationsEnabled !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...ap, animationsEnabled: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-[var(--color-primary)]"
              />
              Enable Motion &amp; Fade Animations
            </label>
          </div>
        </div>
      </div>

      {/* Drag & Drop Section Ordering & Visibility */}
      <div className="glass rounded-2xl p-6 border border-border space-y-4">
        <div>
          <h3 className="font-semibold">Section Ordering &amp; Visibility</h3>
          <p className="text-xs text-muted-foreground">
            Drag and drop sections (or use arrows) to change page order, and toggle visibility per section.
          </p>
        </div>

        <div className="space-y-2">
          {sections.map((sec, idx) => (
            <div
              key={sec.key}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleSectionDrop(idx)}
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface/70 border transition-all ${
                dragIdx === idx ? "border-primary opacity-60" : "border-border"
              }`}
            >
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                <span className="text-xs font-mono text-muted-foreground w-5">
                  {idx + 1}.
                </span>
                <span className="font-medium text-sm">{sec.label}</span>
                <span className="text-[11px] text-muted-foreground">#{sec.key}</span>
              </div>

              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sec.enabled !== false}
                    onChange={(e) => {
                      const updated = sections.map((s) =>
                        s.key === sec.key ? { ...s, enabled: e.target.checked } : s
                      );
                      setSettings({ ...settings, sections: updated });
                    }}
                  />
                  {sec.enabled !== false ? "Visible" : "Hidden"}
                </label>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="p-1.5 rounded-lg hover:bg-card text-muted-foreground disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="p-1.5 rounded-lg hover:bg-card text-muted-foreground disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Links & Footer */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Navbar Links</h3>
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
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add Link
            </button>
          </div>
          <div className="space-y-2.5">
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
                  className="w-32 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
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
                  className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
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
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      navigationLinks: navLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <h3 className="font-semibold">Footer Content</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Brand Logo Text</label>
              <input
                type="text"
                value={footer.brandText || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...footer, brandText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Copyright Text</label>
              <input
                type="text"
                value={footer.copyrightText || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...footer, copyrightText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-medium text-muted-foreground">Footer Links</span>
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/15 text-primary text-xs"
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
                  className="w-32 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
                />
                <input
                  type="text"
                  value={l.href}
                  onChange={(e) => {
                    const next = [...(footer.links || [])];
                    next[idx] = { ...next[idx], href: e.target.value };
                    setSettings({ ...settings, footer: { ...footer, links: next } });
                  }}
                  className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-xs outline-none"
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
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};
