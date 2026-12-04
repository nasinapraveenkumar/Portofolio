import { stripNoSqlOperators } from "../utils/sanitize.js";

export const sanitizeRequestMiddleware = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = stripNoSqlOperators(req.body);
  }
  if (req.query && typeof req.query === "object") {
    const cleanQuery = stripNoSqlOperators(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in cleanQuery)) {
        delete req.query[key];
      } else {
        req.query[key] = cleanQuery[key];
      }
    }
  }
  if (req.params && typeof req.params === "object") {
    req.params = stripNoSqlOperators(req.params);
  }
  next();
};
