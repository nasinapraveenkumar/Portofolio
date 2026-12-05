import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export const Navbar = ({ profile, settings }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const currentYear = new Date().getFullYear();
  const roleParts = (profile?.hero?.professionalTitle || "Creative Developer")
    .split(/\s+/)
    .slice(0, 2);

  const navLinks = (
    settings?.navigationLinks || [
      { href: "#about", label: "About", enabled: true },
      { href: "#projects", label: "Projects", enabled: true },
      { href: "#experience", label: "Experience", enabled: true },
      { href: "#contact", label: "Contact", enabled: true },
    ]
  )
    .filter((l) => l.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-sm border-b border-border"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-6">
        {/* Left Swiss Slash + Micro Stacked Labels */}
        <a
          href="#"
          className="inline-flex items-start gap-5 sm:gap-8 text-foreground group"
        >
          <span className="font-mono-tech text-sm text-muted-foreground group-hover:text-primary transition-colors">
            /
          </span>
          <span className="font-mono-tech text-[10px] sm:text-[11px] leading-[1.35] tracking-[0.08em] uppercase">
            <span className="block">{roleParts[0] || "FULL STACK"}</span>
            <span className="block text-muted-foreground">
              {roleParts[1] || "DEVELOPER"}
            </span>
          </span>
          <span className="hidden sm:block font-mono-tech text-[10px] sm:text-[11px] leading-[1.35] tracking-[0.08em] uppercase">
            <span className="block">PORTFOLIO</span>
            <span className="block text-muted-foreground">{currentYear}</span>
          </span>
        </a>

        {/* Desktop Minimal Underlined Nav */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link, index) => (
            <a
              href={link.href}
              key={`${link.href}-${index}`}
              className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-foreground underline underline-offset-4 decoration-border hover:decoration-primary hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-primary underline underline-offset-4 decoration-primary/60 hover:decoration-primary transition-colors"
          >
            {profile?.hero?.primaryButton?.text || "Contact"}
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 text-foreground hover:text-primary transition-colors"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-3">
            {navLinks.map((link, index) => (
              <a
                href={link.href}
                key={`${link.href}-${index}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-mono-tech text-xs tracking-[0.12em] uppercase py-2 border-b border-border/50 text-foreground hover:text-primary"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-mono-tech text-xs tracking-[0.12em] uppercase py-2 text-primary"
            >
              {profile?.hero?.primaryButton?.text || "Contact Me"}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
