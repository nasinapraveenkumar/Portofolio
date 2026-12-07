import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.VERCEL && process.env.MONGODB_URI) {
    return crypto
      .createHmac("sha256", "portfolio-vercel-jwt-v1")
      .update(process.env.MONGODB_URI)
      .digest("hex");
  }
  throw new Error("JWT_SECRET is not configured");
};

export const getCookieName = () => process.env.COOKIE_NAME || "portfolio_admin_token";

export const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const sameOriginProd =
    process.env.SERVE_FRONTEND === "true" || Boolean(process.env.VERCEL);
  const maxAgeDays = 7;
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd && !sameOriginProd ? "none" : "lax",
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

export const signAdminToken = (admin) => {
  const secret = getJwtSecret();
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
      tv: admin.tokenVersion,
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const extractToken = (req) => {
  const cookieName = getCookieName();
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

export const protectAdmin = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError("Authentication required. Please sign in.", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (err) {
    throw new AppError("Session expired or invalid token. Please sign in again.", 401);
  }

  const admin = await Admin.findById(decoded.sub);
  if (!admin || admin.role !== "admin") {
    throw new AppError("Admin account not found or unauthorized.", 401);
  }

  if (typeof decoded.tv === "number" && decoded.tv !== admin.tokenVersion) {
    throw new AppError("Session has been invalidated. Please sign in again.", 401);
  }

  req.admin = admin;
  next();
});

/**
 * Checks whether the caller is an authenticated admin without failing if unauthenticated.
 * Used for previewing draft content on the public portfolio endpoint.
 */
export const optionalAdmin = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = jwt.verify(token, getJwtSecret());
    const admin = await Admin.findById(decoded.sub);
    if (admin && admin.role === "admin" && decoded.tv === admin.tokenVersion) {
      req.admin = admin;
    }
  } catch {
    // Ignore invalid tokens on public routes
  }
  next();
};
