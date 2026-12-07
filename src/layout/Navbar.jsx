import { Button } from "@/components/Button";
import { Menu, X } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useState } from "react";

export const Navbar = memo(function Navbar({ profile, settings }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const brandText = profile?.hero?.brandLogoText || "NPK";
  const ctaButton = profile?.hero?.primaryButton || { text: "Contact Me", link: "#contact" };
  const navLinks = useMemo(
    () =>
      (
        settings?.navigationLinks || [
          { href: "#about", label: "About", enabled: true },
          { href: "#projects", label: "Projects", enabled: true },
          { href: "#experience", label: "Experience", enabled: true },
          { href: "#testimonials", label: "Testimonials", enabled: true },
        ]
      )
        .filter((l) => l.enabled !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [settings?.navigationLinks]
  );

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCtaClick = useCallback(() => {
    const target = ctaButton.link || "#contact";
    if (target.startsWith("#")) {
      const el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.open(target, "_blank", "noopener,noreferrer");
    }
    setIsMobileMenuOpen(false);
  }, [ctaButton.link]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 transition-all duration-500 ${
        isScrolled ? "glass-strong py-3" : "bg-transparent py-5"
      } z-50`}
    >
      <nav className="container mx-auto px-6 flex items-center justify-between">
        <a
          href="#"
          className="text-xl font-bold tracking-tight hover:text-primary"
        >
          {brandText}
          <span className="text-primary">.</span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          <div className="glass rounded-full px-2 py-1 flex items-center gap-1">
            {navLinks.map((link, index) => (
              <a
                href={link.href}
                key={`${link.href}-${index}`}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground rounded-full hover:bg-surface transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="hidden md:block">
          <Button size="sm" onClick={handleCtaClick}>
            {ctaButton.text || "Contact Me"}
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-foreground cursor-pointer"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass-strong animate-fade-in">
          <div className="container mx-auto px-6 py-6 flex flex-col gap-4">
            {navLinks.map((link, index) => (
              <a
                href={link.href}
                key={`${link.href}-${index}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-lg text-muted-foreground hover:text-foreground py-2"
              >
                {link.label}
              </a>
            ))}

            <Button onClick={handleCtaClick}>
              {ctaButton.text || "Contact Me"}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
});
