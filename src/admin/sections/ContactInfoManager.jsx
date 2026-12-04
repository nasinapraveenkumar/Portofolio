import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";

export const ContactInfoManager = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [contact, setContact] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getProfile();
        setContact(res.data.contact || {});
      } catch (err) {
        toast.error(err.message || "Failed to load contact info");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.updateProfile({ contact });
      setContact(res.data.contact);
      toast.success("Contact information updated");
    } catch (err) {
      toast.error(err.message || "Failed to update contact information");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !contact) {
    return <div className="glass rounded-2xl p-8 h-64 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Contact Information</h2>
          <p className="text-xs text-muted-foreground">
            Manage public contact details, location link, and availability card.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Contact Info"}
        </button>
      </div>

      <div className="glass rounded-2xl p-6 border border-border space-y-5">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Section Tag</label>
            <input
              type="text"
              value={contact.sectionTag || ""}
              onChange={(e) => setContact({ ...contact, sectionTag: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Heading</label>
            <input
              type="text"
              value={contact.heading || ""}
              onChange={(e) => setContact({ ...contact, heading: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Heading Accent</label>
            <input
              type="text"
              value={contact.headingAccent || ""}
              onChange={(e) => setContact({ ...contact, headingAccent: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Contact Description</label>
          <textarea
            rows={2}
            value={contact.description || ""}
            onChange={(e) => setContact({ ...contact, description: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary resize-none"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Email Address</label>
            <input
              type="email"
              value={contact.email || ""}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Phone Number</label>
            <input
              type="text"
              value={contact.phone || ""}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Location</label>
            <input
              type="text"
              value={contact.location || ""}
              onChange={(e) => setContact({ ...contact, location: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Google Maps / Location URL</label>
            <input
              type="url"
              value={contact.locationUrl || ""}
              onChange={(e) => setContact({ ...contact, locationUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Availability Card</h4>
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={contact.isAvailable !== false}
                onChange={(e) =>
                  setContact({ ...contact, isAvailable: e.target.checked })
                }
              />
              Currently Available
            </label>
          </div>
          <input
            type="text"
            placeholder="Availability Title"
            value={contact.availabilityTitle || ""}
            onChange={(e) =>
              setContact({ ...contact, availabilityTitle: e.target.value })
            }
            className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
          />
          <textarea
            rows={2}
            placeholder="Availability description..."
            value={contact.availabilityDescription || ""}
            onChange={(e) =>
              setContact({ ...contact, availabilityDescription: e.target.value })
            }
            className="w-full px-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none resize-none"
          />
        </div>
      </div>
    </form>
  );
};
