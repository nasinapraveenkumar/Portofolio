import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { RichTextEditor } from "../components/RichTextEditor";
import { TagInput } from "../components/TagInput";

const DRAFT_KEY = "admin_draft_hero";

export const HeroManager = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [hero, setHero] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getProfile();
        const serverHero = res.data.hero || {};
        const savedDraft = localStorage.getItem(DRAFT_KEY);
        if (savedDraft) {
          try {
            setHero(JSON.parse(savedDraft));
            setDraftRestored(true);
          } catch {
            setHero(serverHero);
          }
        } else {
          setHero(serverHero);
        }
      } catch (err) {
        toast.error(err.message || "Failed to load Hero data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loading && hero) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(hero));
    }
  }, [hero, loading]);

  const discardDraft = async () => {
    localStorage.removeItem(DRAFT_KEY);
    setDraftRestored(false);
    const res = await adminApi.getProfile();
    setHero(res.data.hero || {});
    toast.info("Reverted to saved server version");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!hero.fullName?.trim()) {
      toast.error("Full name is required");
      return;
    }
    setSaving(true);
    try {
      const res = await adminApi.updateProfile({ hero });
      setHero(res.data.hero);
      localStorage.removeItem(DRAFT_KEY);
      setDraftRestored(false);
      toast.success("Hero section saved and published");
    } catch (err) {
      toast.error(err.message || "Failed to save Hero section");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !hero) {
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Hero Section</h2>
          <p className="text-xs text-muted-foreground">
            Manage your headline, intro, profile &amp; background images, CTAs, and status badge.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {draftRestored && (
            <button
              type="button"
              onClick={discardDraft}
              className="px-3.5 py-2 rounded-xl glass text-xs text-amber-300 hover:bg-surface"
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
            <label className="block text-sm font-medium mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={hero.fullName || ""}
              onChange={(e) => setHero({ ...hero, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Brand Logo Text</label>
            <input
              type="text"
              value={hero.brandLogoText || ""}
              onChange={(e) => setHero({ ...hero, brandLogoText: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Professional Title</label>
            <input
              type="text"
              value={hero.professionalTitle || ""}
              onChange={(e) => setHero({ ...hero, professionalTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Top Status Pill Text</label>
          <input
            type="text"
            value={hero.badgeText || ""}
            onChange={(e) => setHero({ ...hero, badgeText: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Headline Prefix</label>
            <input
              type="text"
              value={hero.headlinePrefix || ""}
              onChange={(e) => setHero({ ...hero, headlinePrefix: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Highlight Word</label>
            <input
              type="text"
              value={hero.headlineHighlight || ""}
              onChange={(e) => setHero({ ...hero, headlineHighlight: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Middle Phrase</label>
            <input
              type="text"
              value={hero.headlineMiddle || ""}
              onChange={(e) => setHero({ ...hero, headlineMiddle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Serif Fallback Word</label>
            <input
              type="text"
              value={hero.headlineSerif || ""}
              onChange={(e) => setHero({ ...hero, headlineSerif: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm focus:border-primary outline-none"
            />
          </div>
        </div>

        <TagInput
          label="Animated Rotating Headline Texts"
          values={hero.animatedTexts || []}
          onChange={(animatedTexts) => setHero({ ...hero, animatedTexts })}
          placeholder="Add rotating phrase (e.g. precision., scalability.)"
        />

        <div>
          <label className="block text-sm font-medium mb-1.5">Short Introduction</label>
          <RichTextEditor
            value={hero.shortIntroduction || ""}
            onChange={(val) => setHero({ ...hero, shortIntroduction: val })}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-2">
          <ImageUploader
            label="Profile Image"
            value={hero.profileImage || ""}
            onChange={(url) => setHero({ ...hero, profileImage: url })}
          />
          <ImageUploader
            label="Hero Background Image"
            value={hero.backgroundImage || ""}
            onChange={(url) => setHero({ ...hero, backgroundImage: url })}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
            <h4 className="text-sm font-semibold">Primary Button</h4>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Button text"
                value={hero.primaryButton?.text || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    primaryButton: { ...hero.primaryButton, text: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
              <input
                type="text"
                placeholder="#contact or URL"
                value={hero.primaryButton?.link || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    primaryButton: { ...hero.primaryButton, link: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Secondary / Resume Button</h4>
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={hero.secondaryButton?.enabled !== false}
                  onChange={(e) =>
                    setHero({
                      ...hero,
                      secondaryButton: {
                        ...hero.secondaryButton,
                        enabled: e.target.checked,
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Download CV"
                value={hero.secondaryButton?.text || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    secondaryButton: { ...hero.secondaryButton, text: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Optional fallback link"
                value={hero.secondaryButton?.link || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    secondaryButton: { ...hero.secondaryButton, link: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Availability Badge</h4>
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={hero.availabilityStatus?.isAvailable !== false}
                  onChange={(e) =>
                    setHero({
                      ...hero,
                      availabilityStatus: {
                        ...hero.availabilityStatus,
                        isAvailable: e.target.checked,
                      },
                    })
                  }
                />
                Available (green pulse)
              </label>
            </div>
            <input
              type="text"
              value={hero.availabilityStatus?.text || ""}
              onChange={(e) =>
                setHero({
                  ...hero,
                  availabilityStatus: {
                    ...hero.availabilityStatus,
                    text: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
            />
          </div>

          <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Floating Stats Badge</h4>
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={hero.statsBadge?.enabled !== false}
                  onChange={(e) =>
                    setHero({
                      ...hero,
                      statsBadge: { ...hero.statsBadge, enabled: e.target.checked },
                    })
                  }
                />
                Show Badge
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="5+"
                value={hero.statsBadge?.value || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    statsBadge: { ...hero.statsBadge, value: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Years Exp."
                value={hero.statsBadge?.label || ""}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    statsBadge: { ...hero.statsBadge, label: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hero.showResumeButton !== false}
              onChange={(e) => setHero({ ...hero, showResumeButton: e.target.checked })}
            />
            Show Resume Download Button in Hero
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hero.showSkillsMarquee !== false}
              onChange={(e) => setHero({ ...hero, showSkillsMarquee: e.target.checked })}
            />
            Show Skills Marquee at Bottom of Hero
          </label>
        </div>
      </div>
    </form>
  );
};
