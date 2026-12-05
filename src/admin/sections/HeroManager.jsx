import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { RichTextEditor } from "../components/RichTextEditor";
import { TagInput } from "../components/TagInput";
import { PageHeader, SettingsRow } from "../components/SettingsLayout";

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
    toast.info("Reverted to saved version");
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
      toast.success("Hero section saved");
    } catch (err) {
      toast.error(err.message || "Failed to save Hero section");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !hero) {
    return <div className="admin-panel h-72 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Hero Section"
        description="Configure your top banner identity, rotating headline, introduction, CTAs, and media assets."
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
          title="Identity & Branding"
          description="Your display name, navbar monogram, title, and status pill."
        >
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="admin-label">Full Name *</label>
              <input
                type="text"
                required
                value={hero.fullName || ""}
                onChange={(e) => setHero({ ...hero, fullName: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Brand Logo Text</label>
              <input
                type="text"
                value={hero.brandLogoText || ""}
                onChange={(e) => setHero({ ...hero, brandLogoText: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Professional Title</label>
              <input
                type="text"
                value={hero.professionalTitle || ""}
                onChange={(e) =>
                  setHero({ ...hero, professionalTitle: e.target.value })
                }
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Top Status Pill Text</label>
            <input
              type="text"
              value={hero.badgeText || ""}
              onChange={(e) => setHero({ ...hero, badgeText: e.target.value })}
              className="admin-input"
            />
          </div>
        </SettingsRow>

        <SettingsRow
          title="Headline & Introduction"
          description="Customize the main hero headline segments, rotating serif words, and intro copy."
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="admin-label">Prefix</label>
              <input
                type="text"
                value={hero.headlinePrefix || ""}
                onChange={(e) => setHero({ ...hero, headlinePrefix: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Highlight Word</label>
              <input
                type="text"
                value={hero.headlineHighlight || ""}
                onChange={(e) =>
                  setHero({ ...hero, headlineHighlight: e.target.value })
                }
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Middle Phrase</label>
              <input
                type="text"
                value={hero.headlineMiddle || ""}
                onChange={(e) => setHero({ ...hero, headlineMiddle: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Serif Fallback</label>
              <input
                type="text"
                value={hero.headlineSerif || ""}
                onChange={(e) => setHero({ ...hero, headlineSerif: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <TagInput
            label="Animated Rotating Phrases"
            values={hero.animatedTexts || []}
            onChange={(animatedTexts) => setHero({ ...hero, animatedTexts })}
            placeholder="e.g. precision., scalability."
          />

          <div>
            <label className="admin-label">Short Introduction</label>
            <RichTextEditor
              value={hero.shortIntroduction || ""}
              onChange={(val) => setHero({ ...hero, shortIntroduction: val })}
            />
          </div>
        </SettingsRow>

        <SettingsRow
          title="Media Assets"
          description="Upload or link your portrait image and subtle background banner."
        >
          <div className="grid md:grid-cols-2 gap-4">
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
        </SettingsRow>

        <SettingsRow
          title="Call-to-Action Buttons"
          description="Configure primary contact action and secondary resume/link button."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-3">
              <h4 className="text-xs font-semibold text-[var(--adm-text)]">
                Primary Button
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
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
                  className="admin-input text-xs"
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
                  className="admin-input text-xs"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[var(--adm-text)]">
                  Secondary / CV Button
                </h4>
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--adm-text-muted)]">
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
                    className="accent-[#C6FF4D]"
                  />
                  Enabled
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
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
                  className="admin-input text-xs"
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
                  className="admin-input text-xs"
                />
              </div>
            </div>
          </div>
        </SettingsRow>

        <SettingsRow
          title="Floating Badges & Visibility"
          description="Control availability indicator, experience stat badge, and technology marquee."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Availability Badge</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--adm-text-muted)]">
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
                    className="accent-[#C6FF4D]"
                  />
                  Available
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
                className="admin-input text-xs"
              />
            </div>

            <div className="p-3.5 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Stats Badge</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--adm-text-muted)]">
                  <input
                    type="checkbox"
                    checked={hero.statsBadge?.enabled !== false}
                    onChange={(e) =>
                      setHero({
                        ...hero,
                        statsBadge: { ...hero.statsBadge, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#C6FF4D]"
                  />
                  Visible
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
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
                  className="admin-input text-xs"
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
                  className="admin-input text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={hero.showResumeButton !== false}
                onChange={(e) =>
                  setHero({ ...hero, showResumeButton: e.target.checked })
                }
                className="accent-[#C6FF4D]"
              />
              Show Resume Download button in Hero
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={hero.showSkillsMarquee !== false}
                onChange={(e) =>
                  setHero({ ...hero, showSkillsMarquee: e.target.checked })
                }
                className="accent-[#C6FF4D]"
              />
              Show Skills Marquee at bottom of Hero
            </label>
          </div>
        </SettingsRow>
      </div>
    </form>
  );
};
