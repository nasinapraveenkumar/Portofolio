import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Download, Eye, Globe, X } from "lucide-react";
import { getResumeDownloadUrl, resolveAssetUrl } from "@/services/api";
import { getIconComponent } from "@/utils/iconMap";

export const Hero = ({ profile, skills = [], socialLinks = [] }) => {
  const hero = profile?.hero || {};
  const resume = profile?.resume || {};

  const fullName = (hero.fullName || "Praveen Kumar").trim();
  const nameWords = fullName.split(/\s+/);
  const firstLine = nameWords[0] || "PRAVEEN";
  const secondLine = nameWords.slice(1).join(" ") || "";

  const animatedTexts = useMemo(() => {
    if (Array.isArray(hero.animatedTexts) && hero.animatedTexts.length > 0) {
      return hero.animatedTexts;
    }
    return [hero.headlineSerif || "precision."];
  }, [hero.animatedTexts, hero.headlineSerif]);

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [showResumePreview, setShowResumePreview] = useState(false);

  useEffect(() => {
    if (animatedTexts.length <= 1) return;
    const interval = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % animatedTexts.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [animatedTexts]);

  const marqueeSkills = useMemo(() => {
    const visible = skills.filter(
      (s) => s.isVisible !== false && s.showInMarquee !== false
    );
    return visible.map((s) => s.name);
  }, [skills]);

  const heroSocials = socialLinks.filter(
    (s) => s.isVisible !== false && s.showInHero !== false
  );

  const primaryBtn = hero.primaryButton || {
    text: "Contact Me",
    link: "#contact",
  };
  const secondaryBtn = hero.secondaryButton || {
    text: "Download CV",
    link: "",
    enabled: true,
  };
  const hasResume = Boolean(resume.fileUrl && resume.downloadEnabled !== false);
  const showSecondaryBtn =
    hero.showResumeButton !== false &&
    secondaryBtn.enabled !== false &&
    (hasResume || Boolean(secondaryBtn.link));

  const introPlain = (hero.shortIntroduction || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const navigateLink = (link) => {
    if (!link) return;
    if (link.startsWith("#")) {
      const target = document.querySelector(link);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const handleSecondaryAction = () => {
    if (hasResume) {
      window.open(getResumeDownloadUrl(), "_blank", "noopener,noreferrer");
    } else if (secondaryBtn.link) {
      navigateLink(secondaryBtn.link);
    }
  };

  return (
    <section className="relative bg-background overflow-hidden">
      {/* Main Full-Viewport Editorial Canvas */}
      <div className="relative min-h-screen max-w-7xl mx-auto px-6 sm:px-10 pt-28 pb-10 flex flex-col justify-between">
        {/* Atmospheric Centered Soft-Focus Portrait Backdrop */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="relative w-[340px] sm:w-[460px] md:w-[540px] aspect-[4/5]">
            <img
              src={resolveAssetUrl(hero.profileImage || "/profile-photo.png")}
              alt=""
              className="w-full h-full object-cover grayscale contrast-125 opacity-35 blur-[2px] scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, transparent 15%, #0B0D0F 72%)",
              }}
            />
          </div>
        </div>

        {/* Spacer for balanced vertical rhythm */}
        <div className="h-6 sm:h-10 relative z-10" />

        {/* Monumental Centerpiece Typography + Intro */}
        <div className="relative z-10 my-auto py-8 space-y-7 max-w-6xl">
          <h1 className="font-display font-medium uppercase text-foreground text-[clamp(3.1rem,11.2vw,8.75rem)] leading-[0.88] tracking-[-0.04em] select-none animate-fade-in">
            <span className="block">{firstLine}</span>
            {secondLine && <span className="block">{secondLine}</span>}
          </h1>

          <div className="max-w-xl space-y-5 animate-fade-in animation-delay-100">
            <p className="font-mono-tech text-[11px] sm:text-xs uppercase tracking-[0.06em] leading-[1.65] text-muted-foreground">
              {introPlain ||
                `${hero.headlinePrefix || "Crafting"} ${
                  hero.headlineHighlight || "digital"
                } ${hero.headlineMiddle || "experiences with"} ${
                  animatedTexts[phraseIdx] || "precision."
                }`}
            </p>

            {/* Minimal Editorial Actions & Social Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
              <button
                type="button"
                onClick={() => navigateLink(primaryBtn.link || "#contact")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-primary-foreground font-mono-tech text-[11px] font-semibold uppercase tracking-[0.08em] hover:brightness-105 transition-all"
              >
                {primaryBtn.text || "Contact Me"}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              {showSecondaryBtn && (
                <button
                  type="button"
                  onClick={handleSecondaryAction}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-foreground underline underline-offset-4 decoration-border hover:decoration-primary hover:text-primary transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {secondaryBtn.text || "Download CV"}
                </button>
              )}

              {hasResume && (
                <button
                  type="button"
                  onClick={() => setShowResumePreview(true)}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-muted-foreground hover:text-primary transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
              )}

              {heroSocials.length > 0 && (
                <div className="flex items-center gap-3 pl-2 border-l border-border">
                  {heroSocials.map((social, idx) => {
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
                        aria-label={social.label || social.platform}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Editorial Anchor Strip */}
        <div className="relative z-10 flex items-end justify-between pt-8">
          <div className="flex items-center gap-6">
            <a
              href="#about"
              className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary transition-colors"
            >
              Scroll Down
            </a>
            {hero.availabilityStatus?.text && (
              <span className="hidden sm:inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    hero.availabilityStatus?.isAvailable !== false
                      ? "bg-primary"
                      : "bg-amber-400"
                  }`}
                />
                {hero.availabilityStatus.text}
              </span>
            )}
          </div>

          {/* Minimal Vertical Line + Dot Indicator */}
          <a
            href="#about"
            aria-label="Scroll to about section"
            className="flex flex-col items-center group"
          >
            <span className="w-px h-16 sm:h-20 bg-border group-hover:bg-primary transition-colors" />
            <span className="w-1.5 h-1.5 rounded-full bg-foreground group-hover:bg-primary transition-colors" />
          </a>
        </div>
      </div>

      {/* Subtle Bottom Stack Ticker */}
      {hero.showSkillsMarquee !== false && marqueeSkills.length > 0 && (
        <div className="border-y border-border bg-card/70 overflow-hidden">
          <div className="flex animate-marquee py-3">
            {[...marqueeSkills, ...marqueeSkills].map((skill, idx) => (
              <div
                key={`${skill}-${idx}`}
                className="flex-shrink-0 flex items-center gap-6 px-6"
              >
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {skill}
                </span>
                <span className="w-1 h-1 bg-border inline-block" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resume Preview Modal */}
      {showResumePreview && hasResume && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setShowResumePreview(false)}
        >
          <div
            className="bg-card rounded-lg w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-surface">
              <div>
                <h3 className="font-display font-semibold text-sm">
                  {resume.fileName || "Resume Preview"}
                </h3>
                {resume.lastUpdatedAt && (
                  <p className="font-mono-tech text-[11px] text-muted-foreground">
                    Updated {new Date(resume.lastUpdatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={getResumeDownloadUrl()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-primary-foreground text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                <button
                  onClick={() => setShowResumePreview(false)}
                  className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-card"
                  aria-label="Close resume preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              src={resolveAssetUrl(resume.fileUrl)}
              title="Resume PDF Preview"
              className="w-full flex-1 bg-white"
            />
          </div>
        </div>
      )}
    </section>
  );
};
