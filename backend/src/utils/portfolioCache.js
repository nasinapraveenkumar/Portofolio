const DEFAULT_TTL_MS = 60 * 1000;

let cachedPortfolio = null;
let expiresAt = 0;

export const getCachedPublicPortfolio = () => {
  if (!cachedPortfolio) return null;
  if (Date.now() > expiresAt) {
    cachedPortfolio = null;
    expiresAt = 0;
    return null;
  }
  return cachedPortfolio;
};

export const setCachedPublicPortfolio = (data, ttlMs = DEFAULT_TTL_MS) => {
  cachedPortfolio = data;
  expiresAt = Date.now() + ttlMs;
};

export const invalidatePortfolioCache = () => {
  cachedPortfolio = null;
  expiresAt = 0;
};
