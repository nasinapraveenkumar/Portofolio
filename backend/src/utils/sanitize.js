/**
 * Recursively removes keys starting with '$' or containing '.' to prevent NoSQL injection.
 */
export const stripNoSqlOperators = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripNoSqlOperators);
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = stripNoSqlOperators(val);
    }
    return clean;
  }
  return value;
};

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "code",
  "pre",
  "a",
  "span",
]);

const SAFE_SCHEMES = /^(https?:|mailto:|\/|#)/i;

const stripDangerousBlocks = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*\/?>/gi, "");

const escapeAttr = (val) =>
  String(val)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/**
 * Sanitizes rich-text HTML descriptions while keeping safe formatting tags.
 */
export const sanitizeRichHtml = (dirtyHtml) => {
  if (typeof dirtyHtml !== "string") return "";
  const cleaned = stripDangerousBlocks(dirtyHtml);

  return cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag, rawAttrs) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return "";
    }
    if (full.startsWith("</")) {
      return `</${tag}>`;
    }
    if (tag === "br") {
      return "<br />";
    }
    if (tag === "a") {
      const hrefMatch = rawAttrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      const safeHref = rawHref && SAFE_SCHEMES.test(rawHref) ? rawHref : "";
      if (safeHref) {
        return `<a href="${escapeAttr(safeHref)}" target="_blank" rel="noopener noreferrer">`;
      }
      return '<a target="_blank" rel="noopener noreferrer">';
    }
    if (tag === "span") {
      const classMatch = rawAttrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const cls = classMatch?.[1] || classMatch?.[2] || "";
      const safeCls = cls.replace(/[^a-zA-Z0-9_\-\s]/g, "").trim();
      return safeCls ? `<span class="${escapeAttr(safeCls)}">` : "<span>";
    }
    return `<${tag}>`;
  });
};

/**
 * Strips all HTML tags for plain-text fields (e.g., contact form).
 */
export const sanitizePlainText = (text) => {
  if (typeof text !== "string") return "";
  return stripDangerousBlocks(text).replace(/<[^>]*>/g, "").trim();
};
