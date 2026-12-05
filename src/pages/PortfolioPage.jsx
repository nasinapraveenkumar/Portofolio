import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { publicApi } from "@/services/api";
import { applySiteSettings } from "@/utils/themeManager";
import { Navbar } from "@/layout/Navbar";
import { Footer } from "@/layout/Footer";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Skills } from "@/sections/Skills";
import { Projects } from "@/sections/Projects";
import { Experience } from "@/sections/Experience";
import { Education } from "@/sections/Education";
import { Certifications } from "@/sections/Certifications";
import { Achievements } from "@/sections/Achievements";
import { Services } from "@/sections/Services";
import { Testimonials } from "@/sections/Testimonials";
import { Contact } from "@/sections/Contact";
import { AlertCircle, Eye, RefreshCw } from "lucide-react";

const DEFAULT_SECTIONS = [
  { key: "hero", label: "Hero", enabled: true, order: 0 },
  { key: "about", label: "About", enabled: true, order: 1 },
  { key: "skills", label: "Skills", enabled: true, order: 2 },
  { key: "projects", label: "Projects", enabled: true, order: 3 },
  { key: "experience", label: "Experience", enabled: true, order: 4 },
  { key: "education", label: "Education", enabled: true, order: 5 },
  { key: "certifications", label: "Certifications", enabled: true, order: 6 },
  { key: "achievements", label: "Achievements", enabled: true, order: 7 },
  { key: "services", label: "Services", enabled: true, order: 8 },
  { key: "testimonials", label: "Testimonials", enabled: true, order: 9 },
  { key: "contact", label: "Contact", enabled: true, order: 10 },
];

export const PortfolioPage = () => {
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get("preview") === "true";

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPortfolio = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await publicApi.getPortfolio(isPreview);
      setPortfolio(res.data);
      if (res.data?.settings) {
        applySiteSettings(res.data.settings);
      }
    } catch (err) {
      setError(err.message || "Unable to load portfolio content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, [isPreview]);

  const orderedSections = useMemo(() => {
    const raw = portfolio?.settings?.sections;
    const list = Array.isArray(raw) && raw.length > 0 ? raw : DEFAULT_SECTIONS;
    return [...list]
      .filter((s) => s.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [portfolio?.settings?.sections]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-3">
        <div className="w-7 h-7 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="font-mono-tech text-xs text-muted-foreground">
          Loading portfolio...
        </p>
      </div>
    );
  }

  if (error && !portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="border border-border bg-card rounded-lg p-8 max-w-md w-full text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold">
            Could not load portfolio
          </h2>
          <p className="text-xs text-muted-foreground">{error}</p>
          <button
            onClick={fetchPortfolio}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:brightness-105"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const {
    profile,
    settings,
    skills = [],
    projects = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    services = [],
    testimonials = [],
    socialLinks = [],
  } = portfolio || {};

  const renderSection = (key) => {
    switch (key) {
      case "hero":
        return (
          <Hero
            key="hero"
            profile={profile}
            skills={skills}
            socialLinks={socialLinks}
            settings={settings}
          />
        );
      case "about":
        return <About key="about" profile={profile} />;
      case "skills":
        return <Skills key="skills" skills={skills} />;
      case "projects":
        return <Projects key="projects" projects={projects} />;
      case "experience":
        return <Experience key="experience" experience={experience} />;
      case "education":
        return <Education key="education" education={education} />;
      case "certifications":
        return (
          <Certifications key="certifications" certifications={certifications} />
        );
      case "achievements":
        return <Achievements key="achievements" achievements={achievements} />;
      case "services":
        return <Services key="services" services={services} />;
      case "testimonials":
        return <Testimonials key="testimonials" testimonials={testimonials} />;
      case "contact":
        return (
          <Contact
            key="contact"
            profile={profile}
            socialLinks={socialLinks}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden portfolio-light-aware bg-background text-foreground">
      <Navbar profile={profile} settings={settings} />
      <main>{orderedSections.map((sec) => renderSection(sec.key))}</main>
      <Footer settings={settings} socialLinks={socialLinks} />

      {isPreview && (
        <div className="fixed bottom-4 right-4 z-50 bg-card border border-primary/60 rounded-md px-3.5 py-2 flex items-center gap-2 font-mono-tech text-xs text-foreground shadow-lg">
          <Eye className="w-3.5 h-3.5 text-primary" />
          <span>Preview Mode (Drafts Visible)</span>
        </div>
      )}
    </div>
  );
};
