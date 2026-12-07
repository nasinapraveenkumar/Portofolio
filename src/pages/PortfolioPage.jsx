import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { publicApi } from "@/services/api";
import { applySiteSettings } from "@/utils/themeManager";
import { Navbar } from "@/layout/Navbar";
import { Hero } from "@/sections/Hero";
import { AlertCircle, Eye, RefreshCw } from "lucide-react";

const BelowFoldPortfolio = lazy(() =>
  import("@/sections/BelowFoldPortfolio").then((m) => ({
    default: m.BelowFoldPortfolio,
  }))
);
const ParticleNetworkCanvas = lazy(() =>
  import("@/components/ParticleNetworkCanvas").then((m) => ({
    default: m.ParticleNetworkCanvas,
  }))
);

const PORTFOLIO_CACHE_KEY = "portfolio_public_cache_v1";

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

function readCachedPortfolio() {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedPortfolio(data) {
  try {
    localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

const PortfolioSections = memo(function PortfolioSections({
  orderedSections,
  portfolio,
}) {
  const {
    profile,
    settings,
    skills = [],
    socialLinks = [],
  } = portfolio || {};

  const showHero = orderedSections.some((s) => s.key === "hero");
  const belowFoldSections = useMemo(
    () => orderedSections.filter((s) => s.key !== "hero"),
    [orderedSections]
  );

  return (
    <>
      <main>
        {showHero && (
          <Hero
            profile={profile}
            skills={skills}
            socialLinks={socialLinks}
            settings={settings}
          />
        )}
        <Suspense fallback={null}>
          <BelowFoldPortfolio
            belowFoldSections={belowFoldSections}
            portfolio={portfolio}
          />
        </Suspense>
      </main>
    </>
  );
});

export const PortfolioPage = () => {
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get("preview") === "true";

  const initialCached = useMemo(
    () => (isPreview ? null : readCachedPortfolio()),
    [isPreview]
  );

  const [portfolio, setPortfolio] = useState(initialCached);
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState("");
  const [mountCanvas, setMountCanvas] = useState(false);

  const fetchPortfolio = useCallback(async () => {
    setError("");
    try {
      const res = await publicApi.getPortfolio(isPreview);
      setPortfolio(res.data);
      if (!isPreview && res.data) {
        writeCachedPortfolio(res.data);
      }
      if (res.data?.settings) {
        applySiteSettings(res.data.settings);
      }
    } catch (err) {
      setError(err.message || "Unable to load portfolio content.");
    } finally {
      setLoading(false);
    }
  }, [isPreview]);

  useEffect(() => {
    if (initialCached?.settings) {
      applySiteSettings(initialCached.settings);
    }
    fetchPortfolio();
  }, [fetchPortfolio, initialCached]);

  useEffect(() => {
    // Defer particle canvas setup until after first paint for snappy FCP/LCP
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setMountCanvas(true), {
        timeout: 450,
      });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(() => setMountCanvas(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  const orderedSections = useMemo(() => {
    const raw = portfolio?.settings?.sections;
    const list = Array.isArray(raw) && raw.length > 0 ? raw : DEFAULT_SECTIONS;
    return [...list]
      .filter((s) => s.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [portfolio?.settings?.sections]);

  if (loading && !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-4">
        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm text-muted-foreground">Loading portfolio...</p>
      </div>
    );
  }

  if (error && !portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="glass rounded-3xl p-8 max-w-md w-full text-center space-y-4 border border-border">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold">Could not load portfolio</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button
            onClick={fetchPortfolio}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { profile, settings } = portfolio || {};
  const isLightTheme = settings?.appearance?.theme === "light";
  const animationsEnabled = settings?.appearance?.animationsEnabled !== false;
  const showParticles = settings?.appearance?.backgroundStyle !== "minimal";

  return (
    <div
      className={`min-h-screen overflow-x-hidden portfolio-light-aware relative ${
        isLightTheme ? "" : "bg-black"
      }`}
    >
      {showParticles && mountCanvas && (
        <Suspense fallback={null}>
          <ParticleNetworkCanvas
            enabled={animationsEnabled}
            isLightTheme={isLightTheme}
          />
        </Suspense>
      )}
      <div className="relative z-10">
        <Navbar profile={profile} settings={settings} />
        <PortfolioSections
          orderedSections={orderedSections}
          portfolio={portfolio}
        />
      </div>

      {isPreview && (
        <div className="fixed bottom-4 right-4 z-50 glass-strong border border-primary/40 rounded-full px-4 py-2 flex items-center gap-2 text-xs font-medium shadow-xl">
          <Eye className="w-4 h-4 text-primary" />
          <span>Admin Preview Mode (Drafts Visible)</span>
        </div>
      )}
    </div>
  );
};
