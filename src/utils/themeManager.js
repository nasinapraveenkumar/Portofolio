import { resolveAssetUrl } from "@/services/api";

const BASE_GOOGLE_FONTS = new Set(["Inter", "Playfair Display"]);
const OPTIONAL_FONT_SPEC = {
  "Space Grotesk": "Space+Grotesk:wght@400;500;600;700",
  "Plus Jakarta Sans": "Plus+Jakarta+Sans:wght@400;500;600;700",
  "JetBrains Mono": "JetBrains+Mono:wght@400;500;600",
};

const ensureFontLoaded = (fontName) => {
  if (!fontName || BASE_GOOGLE_FONTS.has(fontName)) return;
  const spec = OPTIONAL_FONT_SPEC[fontName] || `${encodeURIComponent(fontName)}:wght@400;500;600;700`;
  const id = `dynamic-font-${fontName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
  document.head.appendChild(link);
};

const upsertMeta = (attrName, attrValue, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export const applySiteSettings = (settings) => {
  if (!settings) return;

  const { seo, appearance } = settings;

  if (seo) {
    if (seo.title) document.title = seo.title;
    upsertMeta("name", "description", seo.description);
    if (Array.isArray(seo.keywords) && seo.keywords.length > 0) {
      upsertMeta("name", "keywords", seo.keywords.join(", "));
    }
    upsertMeta("name", "robots", seo.robots || "index, follow");
    upsertMeta("property", "og:title", seo.title);
    upsertMeta("property", "og:description", seo.description);
    if (seo.ogImage) {
      upsertMeta("property", "og:image", resolveAssetUrl(seo.ogImage));
    }
    if (seo.siteName) {
      upsertMeta("property", "og:site_name", seo.siteName);
    }
    if (seo.twitterHandle) {
      upsertMeta("name", "twitter:creator", seo.twitterHandle);
    }

    if (seo.favicon) {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = resolveAssetUrl(seo.favicon);
    }

    if (seo.canonicalUrl) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = seo.canonicalUrl;
    }
  }

  const isLightHex = (hex) => {
    if (typeof hex !== "string") return false;
    const clean = hex.replace("#", "").trim();
    if (![3, 6].includes(clean.length)) return false;
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return false;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62;
  };

  if (appearance) {
    const root = document.documentElement;
    const rawPrimary = appearance.primaryColor?.trim().toLowerCase();
    const legacyPrimarySet = new Set(["#20b2a6", "#23d1c3", "#26c4b8"]);
    const effectivePrimary =
      !rawPrimary || legacyPrimarySet.has(rawPrimary)
        ? "#e4e4e7"
        : appearance.primaryColor;
    const rawSecondary = appearance.secondaryColor?.trim().toLowerCase();
    const effectiveSecondary =
      !rawSecondary || rawSecondary === "#1f2830"
        ? "#181a1f"
        : appearance.secondaryColor;
    const rawAccent = appearance.accentColor?.trim().toLowerCase();
    const legacyAccentSet = new Set(["#f5a623", "#f5ab32"]);
    const effectiveAccent =
      !rawAccent || legacyAccentSet.has(rawAccent)
        ? "#d4d4d8"
        : appearance.accentColor;

    root.style.setProperty("--color-primary", effectivePrimary);
    root.style.setProperty("--color-secondary-foreground", effectivePrimary);
    root.style.setProperty(
      "--color-primary-foreground",
      isLightHex(effectivePrimary) ? "#09090b" : "#ffffff"
    );
    root.style.setProperty("--color-secondary", effectiveSecondary);
    root.style.setProperty("--color-highlight", effectiveAccent);

    if (appearance.theme === "light") {
      root.setAttribute("data-theme", "light");
      root.style.setProperty("--color-background", "#f4f7f9");
      root.style.setProperty("--color-foreground", "#0f172a");
      root.style.setProperty("--color-card", "#ffffff");
      root.style.setProperty("--color-surface", "#ffffff");
      root.style.setProperty("--color-muted", "#e2e8f0");
      root.style.setProperty("--color-muted-foreground", "#475569");
      root.style.setProperty("--color-border", "#cbd5e1");
    } else {
      root.setAttribute("data-theme", "dark");
      root.style.setProperty("--color-background", "#000000");
      root.style.setProperty("--color-foreground", "#f5f5f5");
      root.style.setProperty("--color-card", "#0d0e11");
      root.style.setProperty("--color-surface", "#14161a");
      root.style.setProperty("--color-muted", "#1c1f26");
      root.style.setProperty("--color-muted-foreground", "#9ca3af");
      root.style.setProperty("--color-border", "#262930");
    }

    if (appearance.fontFamily) {
      ensureFontLoaded(appearance.fontFamily);
      document.body.style.fontFamily = `"${appearance.fontFamily}", sans-serif`;
    }
    if (appearance.serifFont) {
      ensureFontLoaded(appearance.serifFont);
      root.style.setProperty("--font-serif-custom", `"${appearance.serifFont}", serif`);
    }

    if (appearance.animationsEnabled === false) {
      root.classList.add("reduce-animations");
    } else {
      root.classList.remove("reduce-animations");
    }
  }
};
