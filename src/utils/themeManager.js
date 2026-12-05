import { resolveAssetUrl } from "@/services/api";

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

  if (appearance) {
    const root = document.documentElement;
    if (appearance.primaryColor) {
      root.style.setProperty("--color-primary", appearance.primaryColor);
      root.style.setProperty("--color-secondary-foreground", appearance.primaryColor);
    }
    if (appearance.secondaryColor) {
      root.style.setProperty("--color-secondary", appearance.secondaryColor);
    }
    if (appearance.accentColor) {
      root.style.setProperty("--color-highlight", appearance.accentColor);
    }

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
      root.style.setProperty("--color-background", "#0f1418");
      root.style.setProperty("--color-foreground", "#f0f2f5");
      root.style.setProperty("--color-card", "#141a1f");
      root.style.setProperty("--color-surface", "#1a2329");
      root.style.setProperty("--color-muted", "#252e37");
      root.style.setProperty("--color-muted-foreground", "#7a8491");
      root.style.setProperty("--color-border", "#242b32");
    }

    if (appearance.fontFamily) {
      document.body.style.fontFamily = `"${appearance.fontFamily}", sans-serif`;
    }
    if (appearance.serifFont) {
      root.style.setProperty("--font-serif-custom", `"${appearance.serifFont}", serif`);
    }

    if (appearance.animationsEnabled === false) {
      root.classList.add("reduce-animations");
    } else {
      root.classList.remove("reduce-animations");
    }
  }
};
