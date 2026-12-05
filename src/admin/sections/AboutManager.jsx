import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { RichTextEditor } from "../components/RichTextEditor";
import { IconPicker } from "../components/IconPicker";
import { PageHeader, SettingsRow } from "../components/SettingsLayout";

const DRAFT_KEY = "admin_draft_about";

export const AboutManager = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [about, setAbout] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getProfile();
        const serverAbout = res.data.about || {};
        const savedDraft = localStorage.getItem(DRAFT_KEY);
        if (savedDraft) {
          try {
            setAbout(JSON.parse(savedDraft));
            setDraftRestored(true);
          } catch {
            setAbout(serverAbout);
          }
        } else {
          setAbout(serverAbout);
        }
      } catch (err) {
        toast.error(err.message || "Failed to load About section");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loading && about) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(about));
    }
  }, [about, loading]);

  const discardDraft = async () => {
    localStorage.removeItem(DRAFT_KEY);
    setDraftRestored(false);
    const res = await adminApi.getProfile();
    setAbout(res.data.about || {});
    toast.info("Reverted to saved About section");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.updateProfile({ about });
      setAbout(res.data.about);
      localStorage.removeItem(DRAFT_KEY);
      setDraftRestored(false);
      toast.success("About section saved");
    } catch (err) {
      toast.error(err.message || "Failed to save About section");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !about) {
    return <div className="admin-panel h-72 animate-pulse" />;
  }

  const updateArrayItem = (field, idx, patch) => {
    const arr = [...(about[field] || [])];
    arr[idx] = { ...arr[idx], ...patch };
    setAbout({ ...about, [field]: arr });
  };

  const removeArrayItem = (field, idx) => {
    setAbout({
      ...about,
      [field]: (about[field] || []).filter((_, i) => i !== idx),
    });
  };

  const addArrayItem = (field, item) => {
    setAbout({
      ...about,
      [field]: [...(about[field] || []), item],
    });
  };

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="About Section"
        description="Edit your biography, career objective, highlight cards, key metrics, and custom metadata."
        actions={
          <>
            {draftRestored && (
              <button
                type="button"
                onClick={discardDraft}
                className="admin-btn-secondary text-amber-300"
              >
                Discard local draft
              </button>
            )}
            <button type="submit" disabled={saving} className="admin-btn-primary">
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        }
      />

      <div>
        <SettingsRow
          title="Heading & Biography"
          description="Set the section title, lead statement, rich bio paragraphs, and career objective."
        >
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className="admin-label">Section Tag</label>
              <input
                type="text"
                value={about.sectionTag || ""}
                onChange={(e) => setAbout({ ...about, sectionTag: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Heading</label>
              <input
                type="text"
                value={about.heading || ""}
                onChange={(e) => setAbout({ ...about, heading: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Heading Accent (Serif)</label>
              <input
                type="text"
                value={about.headingAccent || ""}
                onChange={(e) => setAbout({ ...about, headingAccent: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Personal Introduction</label>
            <input
              type="text"
              value={about.personalIntroduction || ""}
              onChange={(e) =>
                setAbout({ ...about, personalIntroduction: e.target.value })
              }
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Biography Description</label>
            <RichTextEditor
              value={about.description || ""}
              onChange={(val) => setAbout({ ...about, description: val })}
              minHeight="160px"
            />
          </div>

          <div>
            <label className="admin-label">Career Objective Quote</label>
            <textarea
              rows={3}
              value={about.careerObjective || ""}
              onChange={(e) => setAbout({ ...about, careerObjective: e.target.value })}
              className="admin-input resize-none"
            />
          </div>

          <ImageUploader
            label="About Image (displays above highlights if distinct from Hero image)"
            value={about.profileImage || ""}
            onChange={(url) => setAbout({ ...about, profileImage: url })}
          />
        </SettingsRow>

        <SettingsRow
          title="Highlight Cards"
          description="Core engineering principles displayed next to your biography."
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--adm-text-muted)]">
              {(about.highlights || []).length} highlight(s)
            </span>
            <button
              type="button"
              onClick={() =>
                addArrayItem("highlights", {
                  icon: "Code2",
                  title: "New Highlight",
                  description: "Describe this strength...",
                })
              }
              className="admin-btn-secondary text-xs py-1.5 px-2.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add highlight
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {(about.highlights || []).map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[var(--adm-text-muted)]">
                    Card #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem("highlights", idx)}
                    className="p-1 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <IconPicker
                  label="Icon"
                  value={item.icon}
                  onChange={(val) => updateArrayItem("highlights", idx, { icon: val })}
                />
                <input
                  type="text"
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) =>
                    updateArrayItem("highlights", idx, { title: e.target.value })
                  }
                  className="admin-input text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) =>
                    updateArrayItem("highlights", idx, {
                      description: e.target.value,
                    })
                  }
                  className="admin-input text-xs resize-none"
                />
              </div>
            ))}
          </div>
        </SettingsRow>

        <SettingsRow
          title="Statistics & Custom Fields"
          description="Compact numbers and key-value facts displayed below your bio."
        >
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Statistics</span>
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem("statistics", { label: "Metric", value: "10+" })
                  }
                  className="admin-btn-secondary text-xs py-1 px-2"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {(about.statistics || []).map((st, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="10+"
                    value={st.value}
                    onChange={(e) =>
                      updateArrayItem("statistics", idx, { value: e.target.value })
                    }
                    className="admin-input w-24 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Label"
                    value={st.label}
                    onChange={(e) =>
                      updateArrayItem("statistics", idx, { label: e.target.value })
                    }
                    className="admin-input flex-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem("statistics", idx)}
                    className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Custom Information Fields</span>
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem("customFields", { label: "Field", value: "Value" })
                  }
                  className="admin-btn-secondary text-xs py-1 px-2"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              {(about.customFields || []).map((cf, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Label"
                    value={cf.label}
                    onChange={(e) =>
                      updateArrayItem("customFields", idx, { label: e.target.value })
                    }
                    className="admin-input w-28 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={cf.value}
                    onChange={(e) =>
                      updateArrayItem("customFields", idx, { value: e.target.value })
                    }
                    className="admin-input flex-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem("customFields", idx)}
                    className="p-1.5 text-[var(--adm-text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </SettingsRow>
      </div>
    </form>
  );
};
