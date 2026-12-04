import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { RichTextEditor } from "../components/RichTextEditor";
import { IconPicker } from "../components/IconPicker";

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
      toast.success("About section saved and published");
    } catch (err) {
      toast.error(err.message || "Failed to save About section");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !about) {
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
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
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">About Section</h2>
          <p className="text-xs text-muted-foreground">
            Customize your bio, career objective, highlights, statistics, and custom info fields.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {draftRestored && (
            <button
              type="button"
              onClick={discardDraft}
              className="px-3.5 py-2 rounded-xl glass text-xs text-amber-300"
            >
              Discard Auto-Saved Draft
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 border border-border space-y-5">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Section Tag</label>
            <input
              type="text"
              value={about.sectionTag || ""}
              onChange={(e) => setAbout({ ...about, sectionTag: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Heading</label>
            <input
              type="text"
              value={about.heading || ""}
              onChange={(e) => setAbout({ ...about, heading: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Heading Accent (Serif)</label>
            <input
              type="text"
              value={about.headingAccent || ""}
              onChange={(e) => setAbout({ ...about, headingAccent: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Personal Introduction</label>
          <input
            type="text"
            value={about.personalIntroduction || ""}
            onChange={(e) =>
              setAbout({ ...about, personalIntroduction: e.target.value })
            }
            className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">About Description</label>
          <RichTextEditor
            value={about.description || ""}
            onChange={(val) => setAbout({ ...about, description: val })}
            minHeight="180px"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Career Objective</label>
          <textarea
            rows={3}
            value={about.careerObjective || ""}
            onChange={(e) => setAbout({ ...about, careerObjective: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary resize-none"
          />
        </div>

        <ImageUploader
          label="About Profile Image (if different from Hero image, it appears above highlights)"
          value={about.profileImage || ""}
          onChange={(url) => setAbout({ ...about, profileImage: url })}
        />
      </div>

      {/* Highlights */}
      <div className="glass rounded-2xl p-6 border border-border space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Highlights Cards</h3>
          <button
            type="button"
            onClick={() =>
              addArrayItem("highlights", {
                icon: "Code2",
                title: "New Highlight",
                description: "Describe this strength...",
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Add Highlight
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {(about.highlights || []).map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-surface/60 border border-border space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Highlight #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeArrayItem("highlights", idx)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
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
                className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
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
                className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Statistics & Custom Info Fields */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Statistics</h3>
            <button
              type="button"
              onClick={() =>
                addArrayItem("statistics", { label: "Metric", value: "10+" })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add Stat
            </button>
          </div>
          <div className="space-y-2.5">
            {(about.statistics || []).map((st, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Value (e.g. 10+)"
                  value={st.value}
                  onChange={(e) =>
                    updateArrayItem("statistics", idx, { value: e.target.value })
                  }
                  className="w-28 px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
                />
                <input
                  type="text"
                  placeholder="Label (e.g. Projects Built)"
                  value={st.label}
                  onChange={(e) =>
                    updateArrayItem("statistics", idx, { label: e.target.value })
                  }
                  className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem("statistics", idx)}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Custom Information Fields</h3>
            <button
              type="button"
              onClick={() =>
                addArrayItem("customFields", { label: "Field", value: "Value" })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/15 text-primary text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add Field
            </button>
          </div>
          <div className="space-y-2.5">
            {(about.customFields || []).map((cf, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Degree)"
                  value={cf.label}
                  onChange={(e) =>
                    updateArrayItem("customFields", idx, { label: e.target.value })
                  }
                  className="w-36 px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={cf.value}
                  onChange={(e) =>
                    updateArrayItem("customFields", idx, { value: e.target.value })
                  }
                  className="flex-1 px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem("customFields", idx)}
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
