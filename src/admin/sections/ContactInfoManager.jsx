import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { PageHeader, SettingsRow } from "../components/SettingsLayout";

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
    return <div className="admin-panel h-64 animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Contact Information"
        description="Manage public email, phone, location link, and availability notice."
        actions={
          <button type="submit" disabled={saving} className="admin-btn-primary">
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save contact info"}
          </button>
        }
      />

      <div>
        <SettingsRow
          title="Section Copy"
          description="Header and subtitle displayed above the public contact form."
        >
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className="admin-label">Section Tag</label>
              <input
                type="text"
                value={contact.sectionTag || ""}
                onChange={(e) => setContact({ ...contact, sectionTag: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Heading</label>
              <input
                type="text"
                value={contact.heading || ""}
                onChange={(e) => setContact({ ...contact, heading: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Heading Accent</label>
              <input
                type="text"
                value={contact.headingAccent || ""}
                onChange={(e) =>
                  setContact({ ...contact, headingAccent: e.target.value })
                }
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Intro Description</label>
            <textarea
              rows={2}
              value={contact.description || ""}
              onChange={(e) => setContact({ ...contact, description: e.target.value })}
              className="admin-input resize-none"
            />
          </div>
        </SettingsRow>

        <SettingsRow
          title="Direct Contact Channels"
          description="Public contact links displayed alongside the contact form."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Email Address</label>
              <input
                type="email"
                value={contact.email || ""}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Phone Number</label>
              <input
                type="text"
                value={contact.phone || ""}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Location</label>
              <input
                type="text"
                value={contact.location || ""}
                onChange={(e) => setContact({ ...contact, location: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Google Maps / Location URL</label>
              <input
                type="url"
                value={contact.locationUrl || ""}
                onChange={(e) => setContact({ ...contact, locationUrl: e.target.value })}
                className="admin-input"
              />
            </div>
          </div>
        </SettingsRow>

        <SettingsRow
          title="Availability Card"
          description="Let visitors know whether you are open for roles or freelance work."
        >
          <label className="inline-flex items-center gap-2 text-xs text-[var(--adm-text)] cursor-pointer">
            <input
              type="checkbox"
              checked={contact.isAvailable !== false}
              onChange={(e) =>
                setContact({ ...contact, isAvailable: e.target.checked })
              }
              className="accent-[#C6FF4D]"
            />
            Currently available for opportunities
          </label>
          <div>
            <label className="admin-label">Card Heading</label>
            <input
              type="text"
              value={contact.availabilityTitle || ""}
              onChange={(e) =>
                setContact({ ...contact, availabilityTitle: e.target.value })
              }
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Availability Message</label>
            <textarea
              rows={2}
              value={contact.availabilityDescription || ""}
              onChange={(e) =>
                setContact({ ...contact, availabilityDescription: e.target.value })
              }
              className="admin-input resize-none"
            />
          </div>
        </SettingsRow>
      </div>
    </form>
  );
};
