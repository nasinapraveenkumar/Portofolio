import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { TagInput } from "../components/TagInput";
import { PageHeader, SettingsRow } from "../components/SettingsLayout";

export const SeoManager = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seo, setSeo] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getSettings();
        setSeo(res.data.seo || {});
      } catch (err) {
        toast.error(err.message || "Failed to load SEO settings");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.updateSettings({ seo });
      setSeo(res.data.seo);
      toast.success("SEO settings saved");
    } catch (err) {
      toast.error(err.message || "Failed to save SEO settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !seo) {
    return <div className="admin-panel h-64 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="SEO & Metadata"
        description="Configure page title, meta description, keywords, Open Graph preview image, and indexing directives."
        actions={
          <button type="submit" disabled={saving} className="admin-btn-primary">
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save SEO settings"}
          </button>
        }
      />

      <div>
        <SettingsRow
          title="Search Engine Metadata"
          description="Used by Google and browser tabs to index and title your portfolio."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Website Title</label>
              <input
                type="text"
                value={seo.title || ""}
                onChange={(e) => setSeo({ ...seo, title: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">OG Site Name</label>
              <input
                type="text"
                value={seo.siteName || ""}
                onChange={(e) => setSeo({ ...seo, siteName: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Meta Description</label>
            <textarea
              rows={3}
              value={seo.description || ""}
              onChange={(e) => setSeo({ ...seo, description: e.target.value })}
              className="admin-input resize-none"
            />
          </div>

          <TagInput
            label="Keywords"
            values={seo.keywords || []}
            onChange={(keywords) => setSeo({ ...seo, keywords })}
            placeholder="Add keyword and press Enter..."
          />
        </SettingsRow>

        <SettingsRow
          title="Indexing & Canonical"
          description="Control search crawler directives and social handle attribution."
        >
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="admin-label">Canonical URL</label>
              <input
                type="url"
                placeholder="https://yourdomain.com"
                value={seo.canonicalUrl || ""}
                onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Robots Directive</label>
              <select
                value={seo.robots || "index, follow"}
                onChange={(e) => setSeo({ ...seo, robots: e.target.value })}
                className="admin-input"
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Twitter / X Handle</label>
              <input
                type="text"
                placeholder="@username"
                value={seo.twitterHandle || ""}
                onChange={(e) => setSeo({ ...seo, twitterHandle: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>
        </SettingsRow>

        <SettingsRow
          title="Social Sharing & Icon"
          description="Open Graph image shown when sharing your link and site favicon."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <ImageUploader
              label="Open Graph Image"
              value={seo.ogImage || ""}
              onChange={(url) => setSeo({ ...seo, ogImage: url })}
            />
            <ImageUploader
              label="Favicon"
              value={seo.favicon || ""}
              onChange={(url) => setSeo({ ...seo, favicon: url })}
            />
          </div>
        </SettingsRow>
      </div>
    </form>
  );
};
