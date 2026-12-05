import { ArrowUpRight, Globe } from "lucide-react";
import { getIconComponent } from "@/utils/iconMap";

export const Footer = ({ settings, socialLinks = [] }) => {
  const currentYear = new Date().getFullYear();
  const brandText = settings?.footer?.brandText || "NPK";
  const copyrightText =
    settings?.footer?.copyrightText || "Praveen Kumar · Creating Ideas into Reality";
  const footerLinks = settings?.footer?.links || [
    { href: "#about", label: "About" },
    { href: "#projects", label: "Projects" },
    { href: "#experience", label: "Experience" },
    { href: "#contact", label: "Contact" },
  ];

  const visibleSocials = socialLinks.filter(
    (s) => s.isVisible !== false && s.showInFooter !== false
  );

  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid gap-8 md:grid-cols-3 items-center">
          {/* Brand & Copyright */}
          <div className="space-y-2">
            <a
              href="#"
              className="font-display text-lg font-semibold tracking-tight text-foreground"
            >
              {brandText}
              <span className="text-primary">.</span>
            </a>
            <p className="font-mono-tech text-xs text-muted-foreground">
              © {currentYear} {copyrightText}
            </p>
          </div>

          {/* Anchor Links */}
          <nav className="flex flex-wrap md:justify-center gap-x-6 gap-y-2">
            {footerLinks.map((link, idx) => (
              <a
                key={`${link.href}-${idx}`}
                href={link.href}
                className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social Links */}
          <div className="flex items-center md:justify-end gap-2">
            {visibleSocials.map((social, idx) => {
              const Icon = getIconComponent(social.icon || social.platform, Globe);
              return (
                <a
                  key={social._id || idx}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label || social.platform}
                  className="p-2 rounded-md border border-border bg-card text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
            <a
              href="#"
              className="ml-2 inline-flex items-center gap-1 font-mono-tech text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              title="Back to top"
            >
              TOP <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
