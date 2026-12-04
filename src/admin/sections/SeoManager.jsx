import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ImageUploader } from "../components/ImageUploader";
import { TagInput } from "../components/TagInput";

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
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">SEO &amp; Social Sharing</h2>
          <p className="text-xs text-muted-foreground">
            Control meta title, description, keywords, Open Graph image, favicon, and robots rules.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save SEO Settings"}
        </button>
      </div>

      <div className="glass rounded-2xl p-6 border border-border space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Website Title</label>
            <input
              type="text"
              value={seo.title || ""}
              onChange={(e) => setSeo({ ...seo, title: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Site Name (OG Site Name)</label>
            <input
              type="text"
              value={seo.siteName || ""}
              onChange={(e) => setSeo({ ...seo, siteName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Meta Description</label>
          <textarea
            rows={3}
            value={seo.description || ""}
            onChange={(e) => setSeo({ ...seo, description: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary resize-none"
          />
        </div>

        <TagInput
          label="SEO Keywords"
          values={seo.keywords || []}
          onChange={(keywords) => setSeo({ ...seo, keywords })}
          placeholder="Add keyword and press Enter..."
        />

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Canonical URL</label>
            <input
              type="url"
              placeholder="https://yourdomain.com"
              value={seo.canonicalUrl || ""}
              onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Robots Directive</label>
            <select
              value={seo.robots || "index, follow"}
              onChange={(e) => setSeo({ ...seo, robots: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            >
              <option value="index, follow">index, follow</option>
              <option value="noindex, follow">noindex, follow</option>
              <option value="index, nofollow">index, nofollow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Twitter / X Handle</label>
            <input
              type="text"
              placeholder="@username"
              value={seo.twitterHandle || ""}
              onChange={(e) => setSeo({ ...seo, twitterHandle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-2">
          <ImageUploader
            label="Open Graph (Social Share) Image"
            value={seo.ogImage || ""}
            onChange={(url) => setSeo({ ...seo, ogImage: url })}
          />
          <ImageUploader
            label="Favicon"
            value={seo.favicon || ""}
            onChange={(url) => setSeo({ ...seo, favicon: url })}
          />
        </div>
      </div>
    </form>
  );
};
