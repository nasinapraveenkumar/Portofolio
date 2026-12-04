import sanitizeHtmlLib from "sanitize-html";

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

/**
 * Sanitizes rich-text HTML descriptions while keeping safe formatting tags.
 */
export const sanitizeRichHtml = (dirtyHtml) => {
  if (typeof dirtyHtml !== "string") return "";
  return sanitizeHtmlLib(dirtyHtml, {
    allowedTags: [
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
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      span: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtmlLib.simpleTransform("a", {
        rel: "noopener noreferrer",
        target: "_blank",
      }),
    },
  });
};

/**
 * Strips all HTML tags for plain-text fields (e.g., contact form).
 */
export const sanitizePlainText = (text) => {
  if (typeof text !== "string") return "";
  return sanitizeHtmlLib(text, { allowedTags: [], allowedAttributes: {} }).trim();
};
