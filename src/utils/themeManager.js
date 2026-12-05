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
    // Upgrade legacy default #20b2a6 to the new Premium Dark System #C6FF4D unless customized
    const resolvedPrimary =
      !appearance.primaryColor || appearance.primaryColor.toLowerCase() === "#20b2a6"
        ? "#C6FF4D"
        : appearance.primaryColor;
    const resolvedAccent =
      !appearance.accentColor || appearance.accentColor.toLowerCase() === "#f5a623"
        ? "#C6FF4D"
        : appearance.accentColor;

    root.style.setProperty("--color-primary", resolvedPrimary);
    root.style.setProperty("--color-secondary-foreground", resolvedPrimary);
    root.style.setProperty("--color-highlight", resolvedAccent);

    if (appearance.theme === "light") {
      root.setAttribute("data-theme", "light");
      root.style.setProperty("--color-background", "#f6f7f5");
      root.style.setProperty("--color-foreground", "#0b0d0f");
      root.style.setProperty("--color-primary-foreground", "#0b0d0f");
      root.style.setProperty("--color-card", "#ffffff");
      root.style.setProperty("--color-secondary", "#eef0ed");
      root.style.setProperty("--color-surface", "#f0f2ef");
      root.style.setProperty("--color-muted", "#e4e7e2");
      root.style.setProperty("--color-muted-foreground", "#525a65");
      root.style.setProperty("--color-border", "#d4d9df");
    } else {
      root.setAttribute("data-theme", "dark");
      root.style.setProperty("--color-background", "#0B0D0F");
      root.style.setProperty("--color-foreground", "#F5F5F0");
      root.style.setProperty("--color-primary-foreground", "#0B0D0F");
      root.style.setProperty("--color-card", "#121519");
      root.style.setProperty("--color-secondary", "#121519");
      root.style.setProperty("--color-surface", "#171B20");
      root.style.setProperty("--color-muted", "#171B20");
      root.style.setProperty("--color-muted-foreground", "#9299A2");
      root.style.setProperty("--color-border", "#292E35");
    }

    if (appearance.fontFamily) {
      document.body.style.fontFamily = `"${appearance.fontFamily}", sans-serif`;
    }
    if (appearance.serifFont) {
      root.style.setProperty(
        "--font-serif-custom",
        `"${appearance.serifFont}", sans-serif`
      );
    }

    if (appearance.animationsEnabled === false) {
      root.classList.add("reduce-animations");
    } else {
      root.classList.remove("reduce-animations");
    }
  }
};
