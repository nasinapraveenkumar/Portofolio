import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  AlertCircle,
  Globe,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/Button";
import { useState } from "react";
import { publicApi } from "@/services/api";
import { getIconComponent } from "@/utils/iconMap";

export const Contact = ({ profile, socialLinks = [] }) => {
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

  const contactItems = [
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
  ].filter(Boolean);

  const visibleSocials = socialLinks.filter(
    (s) => s.isVisible !== false && s.showInContact !== false
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const response = await publicApi.submitContact(formData);
      setSubmitStatus({
        type: "success",
        message:
          response.message ||
          "Message sent successfully! I'll get back to you soon.",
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
  };

  return (
    <section
      id="contact"
      className="py-24 border-t border-border bg-card/40"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-[1fr_1.15fr] gap-12 items-start">
          {/* Left Column: Editorial Intro & Channels */}
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
                10 / {contact.sectionTag || "Get In Touch"}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
                {contact.heading || "Let's build"}{" "}
                <span className="text-muted-foreground font-normal">
                  {contact.headingAccent || "something great."}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md">
                {contact.description ||
                  "Have a project in mind? Send me a message and let's discuss how we can work together."}
              </p>
            </div>

            {/* Ruled Contact Channels */}
            <div className="border-t border-border divide-y divide-border">
              {contactItems.map((item, i) => (
                <a
                  key={i}
                  href={item.href}
                  target={item.label === "Location" ? "_blank" : undefined}
                  rel={
                    item.label === "Location" ? "noopener noreferrer" : undefined
                  }
                  className="py-4 flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <item.icon className="w-4 h-4 text-primary flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-mono-tech text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </div>
                      <div className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {item.value}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </a>
              ))}
            </div>

            {visibleSocials.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {visibleSocials.map((social, idx) => {
                  const Icon = getIconComponent(
                    social.icon || social.platform,
                    Globe
                  );
                  return (
                    <a
                      key={social._id || idx}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-card text-xs text-muted-foreground hover:border-primary hover:text-foreground transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5 text-primary" />
                      <span>{social.label || social.platform}</span>
                    </a>
                  );
                })}
              </div>
            )}

            {/* Availability Note */}
            <div className="border border-border bg-card rounded-lg p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    contact.isAvailable !== false ? "bg-primary" : "bg-amber-400"
                  }`}
                />
                <span className="font-mono-tech text-xs uppercase tracking-wider text-foreground">
                  {contact.availabilityTitle || "Currently Available"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {contact.availabilityDescription ||
                  "I'm currently open to new opportunities and exciting projects."}
              </p>
            </div>
          </div>

          {/* Right Column: Clean Form */}
          <div className="border border-border bg-card rounded-lg p-6 sm:p-8">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-background rounded-md border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-background rounded-md border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5"
                >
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
                  className="w-full px-3.5 py-2.5 bg-background rounded-md border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5"
                >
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
                  placeholder="Tell me about your project or idea..."
                  className="w-full px-3.5 py-2.5 bg-background rounded-md border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors resize-none"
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
                    <Send className="w-4 h-4" />
                  </>
                )}
              </Button>

              {submitStatus.type && (
                <div
                  className={`flex items-center gap-2.5 p-3.5 rounded-md border text-xs ${
                    submitStatus.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-red-500/10 border-red-500/30 text-red-300"
                  }`}
                >
                  {submitStatus.type === "success" ? (
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <p>{submitStatus.message}</p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
