import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { ArrowRight, ChevronDown, Download, Eye, Globe, X } from "lucide-react";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import { RichTextContent } from "@/components/RichTextContent";
import { getResumeDownloadUrl, resolveAssetUrl } from "@/services/api";
import { getIconComponent } from "@/utils/iconMap";

export const Hero = ({ profile, skills = [], socialLinks = [], settings }) => {
  const hero = profile?.hero || {};
  const resume = profile?.resume || {};
  const backgroundStyle = settings?.appearance?.backgroundStyle || "particles";

  const animatedTexts = useMemo(() => {
    if (Array.isArray(hero.animatedTexts) && hero.animatedTexts.length > 0) {
      return hero.animatedTexts;
    }
    return [hero.headlineSerif || "precision."];
  }, [hero.animatedTexts, hero.headlineSerif]);

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [showResumePreview, setShowResumePreview] = useState(false);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [resumeError, setResumeError] = useState("");

  useEffect(() => {
    if (animatedTexts.length <= 1) return;
    const interval = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % animatedTexts.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [animatedTexts]);

  const particles = useMemo(
    () =>
      [...Array(30)].map((_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        duration: 15 + (i % 10) * 2,
        delay: (i % 5) * 0.9,
      })),
    []
  );

  const marqueeSkills = useMemo(() => {
    const visible = skills.filter((s) => s.isVisible !== false && s.showInMarquee !== false);
    return visible.map((s) => s.name);
  }, [skills]);

  const heroSocials = socialLinks.filter(
    (s) => s.isVisible !== false && s.showInHero !== false
  );

  const primaryBtn = hero.primaryButton || { text: "Contact Me", link: "#contact" };
  const secondaryBtn = hero.secondaryButton || { text: "Download CV", link: "", enabled: true };
  const hasResume = Boolean(resume.fileUrl && resume.downloadEnabled !== false);
  const showSecondaryBtn =
    hero.showResumeButton !== false &&
    secondaryBtn.enabled !== false &&
    (hasResume || Boolean(secondaryBtn.link));

  const navigateLink = (link) => {
    if (!link) return;
    if (link.startsWith("#")) {
      const target = document.querySelector(link);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const handleSecondaryAction = async () => {
    setResumeError("");
    if (hasResume) {
      setDownloadingResume(true);
      try {
        const res = await fetch(getResumeDownloadUrl(), {
          credentials: "include",
        });
        if (!res.ok) {
          const ct = res.headers.get("content-type") || "";
          const errData = ct.includes("application/json") ? await res.json() : {};
          throw new Error(errData.message || "Unable to download resume.");
        }
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = resume.fileName || "Resume.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      } catch (err) {
        setResumeError(err.message || "Failed to download resume.");
      } finally {
        setDownloadingResume(false);
      }
    } else if (secondaryBtn.link) {
      navigateLink(secondaryBtn.link);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Bg */}
      <div className="absolute inset-0">
        {hero.backgroundImage && (
          <img
            src={resolveAssetUrl(hero.backgroundImage)}
            alt="Hero background"
            className="w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/80 to-background" />
      </div>

      {/* Animated Background Particles */}
      {backgroundStyle === "particles" && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute w-1.5 h-1.5 rounded-full opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
                left: p.left,
                top: p.top,
                animation: `slow-drift ${p.duration}s ease-in-out infinite`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {backgroundStyle === "grid" && (
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--color-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-border) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      )}

      {/* Content */}
      <div className="container mx-auto px-6 pt-32 pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text Content */}
          <div className="space-y-8">
            {hero.badgeText && (
              <div className="animate-fade-in">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-primary">
                  <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                  {hero.badgeText}
                </span>
              </div>
            )}

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight animate-fade-in animation-delay-100">
                {hero.headlinePrefix || "Crafting"}{" "}
                <span className="text-primary glow-text">
                  {hero.headlineHighlight || "digital"}
                </span>
                <br />
                {hero.headlineMiddle || "experiences with"}
                <br />
                <span className="font-serif italic font-normal text-white transition-all duration-500">
                  {animatedTexts[phraseIdx] || hero.headlineSerif || "precision."}
                </span>
              </h1>
              <div className="text-lg text-muted-foreground max-w-lg animate-fade-in animation-delay-200">
                <RichTextContent html={hero.shortIntroduction} />
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 animate-fade-in animation-delay-300">
              <Button size="lg" onClick={() => navigateLink(primaryBtn.link || "#contact")}>
                {primaryBtn.text || "Contact Me"} <ArrowRight className="w-5 h-5" />
              </Button>

              {showSecondaryBtn && (
                <AnimatedBorderButton
                  type="button"
                  disabled={downloadingResume}
                  onClick={handleSecondaryAction}
                >
                  <Download className="w-5 h-5" />
                  {downloadingResume
                    ? "Downloading..."
                    : secondaryBtn.text || "Download CV"}
                </AnimatedBorderButton>
              )}

              {hasResume && (
                <button
                  type="button"
                  onClick={() => setShowResumePreview(true)}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors px-2 py-2"
                  title="Preview Resume"
                >
                  <Eye className="w-4 h-4" />
                  Preview CV
                </button>
              )}
            </div>

            {resumeError && (
              <p className="text-xs text-red-400">{resumeError}</p>
            )}

            {/* Social Links */}
            {heroSocials.length > 0 && (
              <div className="flex items-center gap-4 animate-fade-in animation-delay-400">
                <span className="text-sm text-muted-foreground">Follow me: </span>
                {heroSocials.map((social, idx) => {
                  const Icon = getIconComponent(social.icon || social.platform, Globe);
                  return (
                    <a
                      key={social._id || idx}
                      target="_blank"
                      rel="noopener noreferrer"
                      href={social.url}
                      aria-label={social.label || social.platform}
                      className="p-2 rounded-full glass hover:bg-primary/10 hover:text-primary transition-all duration-300"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column - Profile Image */}
          <div className="relative animate-fade-in animation-delay-300">
            <div className="relative max-w-md mx-auto">
              <div
                className="absolute inset-0 
              rounded-3xl bg-gradient-to-br 
              from-primary/30 via-transparent 
              to-primary/10 blur-2xl animate-pulse"
              />
              <div className="relative glass rounded-3xl p-2 glow-border">
                <img
                  src={resolveAssetUrl(hero.profileImage || "/profile-photo.png")}
                  alt={hero.fullName || "PRAVEEN KUMAR"}
                  className="w-full aspect-[4/5] object-cover rounded-2xl"
                />

                {/* Floating Availability Badge */}
                {hero.availabilityStatus?.text && (
                  <div className="absolute -bottom-4 -right-4 glass rounded-xl px-4 py-3 animate-float">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-3 h-3 rounded-full animate-pulse ${
                          hero.availabilityStatus?.isAvailable !== false
                            ? "bg-green-500"
                            : "bg-amber-500"
                        }`}
                      />
                      <span className="text-sm font-medium">
                        {hero.availabilityStatus.text}
                      </span>
                    </div>
                  </div>
                )}

                {/* Stats Badge */}
                {hero.statsBadge?.enabled !== false && hero.statsBadge?.value && (
                  <div className="absolute -top-4 -left-4 glass rounded-xl px-4 py-3 animate-float animation-delay-500">
                    <div className="text-2xl font-bold text-primary">
                      {hero.statsBadge.value}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {hero.statsBadge.label}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Skills Marquee */}
        {hero.showSkillsMarquee !== false && marqueeSkills.length > 0 && (
          <div className="mt-20 animate-fade-in animation-delay-600">
            <p className="text-sm text-muted-foreground mb-6 text-center">
              Technologies I work with
            </p>
            <div className="relative overflow-hidden">
              <div
                className="absolute left-0 top-0 bottom-0 w-32
               bg-gradient-to-r from-background to-transparent z-10"
              />
              <div
                className="absolute right-0 top-0 bottom-0 w-32
               bg-gradient-to-l from-background to-transparent z-10"
              />
              <div className="flex animate-marquee">
                {[...marqueeSkills, ...marqueeSkills].map((skill, idx) => (
                  <div key={`${skill}-${idx}`} className="flex-shrink-0 px-8 py-4">
                    <span className="text-xl font-semibold text-muted-foreground/50 hover:text-muted-foreground transition-colors">
                      {skill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 
      animate-fade-in animation-delay-800"
      >
        <a
          href="#about"
          className="flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
        >
          <span className="text-xs uppercase tracking-wider">Scroll</span>
          <ChevronDown className="w-6 h-6 animate-bounce" />
        </a>
      </div>

      {/* Resume Preview Modal */}
      {showResumePreview && hasResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-strong rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden border border-border">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="font-semibold text-lg">
                  {resume.fileName || "Resume Preview"}
                </h3>
                {resume.lastUpdatedAt && (
                  <p className="text-xs text-muted-foreground">
                    Updated {new Date(resume.lastUpdatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={getResumeDownloadUrl()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
                <button
                  onClick={() => setShowResumePreview(false)}
                  className="p-2 rounded-full hover:bg-surface"
                  aria-label="Close resume preview"
                >
                  <X className="w-5 h-5" />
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
