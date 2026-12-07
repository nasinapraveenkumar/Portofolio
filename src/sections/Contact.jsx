import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  AlertCircle,
  Globe,
} from "lucide-react";
import { Button } from "@/components/Button";
import { memo, useCallback, useMemo, useState } from "react";
import { publicApi } from "@/services/api";
import { getIconComponent } from "@/utils/iconMap";

export const Contact = memo(function Contact({ profile, socialLinks = [] }) {
  const contact = profile?.contact || {};
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({
    type: null,
    message: "",
  });

  const contactItems = useMemo(
    () =>
      [
        contact.email && {
          icon: Mail,
          label: "Email",
          value: contact.email,
          href: `mailto:${contact.email}`,
        },
        contact.phone && {
          icon: Phone,
          label: "Phone",
          value: contact.phone,
          href: `tel:${contact.phone.replace(/\s+/g, "")}`,
        },
        contact.location && {
          icon: MapPin,
          label: "Location",
          value: contact.location,
          href: contact.locationUrl || "#",
        },
      ].filter(Boolean),
    [contact.email, contact.location, contact.locationUrl, contact.phone]
  );

  const visibleSocials = useMemo(
    () => socialLinks.filter((s) => s.isVisible !== false && s.showInContact !== false),
    [socialLinks]
  );

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const response = await publicApi.submitContact(formData);
      setSubmitStatus({
        type: "success",
        message:
          response.message || "Message sent successfully! I'll get back to you soon.",
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setSubmitStatus({
        type: "error",
        message: err.message || "Failed to send message. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  return (
    <section id="contact" className="py-32 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-highlight/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            {contact.sectionTag || "Get In Touch"}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            {contact.heading || "Let's build"}{" "}
            <span className="font-serif italic font-normal text-white">
              {contact.headingAccent || "something great."}
            </span>
          </h2>
          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            {contact.description ||
              "Have a project in mind? I'd love to hear about it. Send me a message and let's discuss how we can work together."}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <div className="glass p-8 rounded-3xl border border-primary/30 animate-fade-in animation-delay-300">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium mb-2">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Your name..."
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium mb-2">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="Project inquiry, collaboration, internship..."
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder="Your message..."
                  className="w-full px-4 py-3 bg-surface rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                />
              </div>

              <Button
                className="w-full"
                type="submit"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>Sending...</>
                ) : (
                  <>
                    Send Message
                    <Send className="w-5 h-5" />
                  </>
                )}
              </Button>

              {submitStatus.type && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl ${
                    submitStatus.type === "success"
                      ? "bg-green-500/10 border border-green-500/20 text-green-400"
                      : "bg-red-500/10 border border-red-500/20 text-red-400"
                  }`}
                >
                  {submitStatus.type === "success" ? (
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  )}
                  <p className="text-sm">{submitStatus.message}</p>
                </div>
              )}
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-6 animate-fade-in animation-delay-400">
            <div className="glass rounded-3xl p-8">
              <h3 className="text-xl font-semibold mb-6">Contact Information</h3>
              <div className="space-y-4">
                {contactItems.map((item, i) => (
                  <a
                    key={i}
                    href={item.href}
                    target={item.label === "Location" ? "_blank" : undefined}
                    rel={item.label === "Location" ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 p-4 rounded-xl hover:bg-surface transition-colors group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">
                        {item.label}
                      </div>
                      <div className="font-medium break-all">{item.value}</div>
                    </div>
                  </a>
                ))}
              </div>

              {visibleSocials.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
                    Connect
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {visibleSocials.map((social, idx) => {
                      const Icon = getIconComponent(social.icon || social.platform, Globe);
                      return (
                        <a
                          key={social._id || idx}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass hover:bg-primary/10 hover:text-primary text-xs font-medium transition-all"
                        >
                          <Icon className="w-4 h-4" />
                          <span>{social.label || social.platform}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Availability Card */}
            <div className="glass rounded-3xl p-8 border border-primary/30">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`w-3 h-3 rounded-full animate-pulse ${
                    contact.isAvailable !== false ? "bg-green-500" : "bg-amber-500"
                  }`}
                />
                <span className="font-medium">
                  {contact.availabilityTitle || "Currently Available"}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                {contact.availabilityDescription ||
                  "I'm currently open to new opportunities and exciting projects. Let's talk!"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
