import { memo, useMemo } from "react";
import { Globe } from "lucide-react";
import { getIconComponent } from "@/utils/iconMap";

export const Footer = memo(function Footer({ settings, socialLinks = [] }) {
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

  const visibleSocials = useMemo(
    () => socialLinks.filter((s) => s.isVisible !== false && s.showInFooter !== false),
    [socialLinks]
  );

  return (
    <footer className="py-12 border-t border-border">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo & Copyright */}
          <div className="text-center md:text-left">
            <a href="#" className="text-xl font-bold tracking-tight">
              {brandText}
              <span className="text-primary">.</span>
            </a>
            <p className="text-sm text-muted-foreground mt-2">
              © {currentYear} {copyrightText}
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-6">
            {footerLinks.map((link, idx) => (
              <a
                key={`${link.href}-${idx}`}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {visibleSocials.map((social, idx) => {
              const Icon = getIconComponent(social.icon || social.platform, Globe);
              return (
                <a
                  key={social._id || idx}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label || social.platform}
                  className="p-2 rounded-full glass hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
});
