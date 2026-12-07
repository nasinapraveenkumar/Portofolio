import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import { connectDatabase } from "./config/database.js";
import { ensureSeeded } from "./scripts/seedData.js";
import { UPLOADS_ROOT } from "./utils/fileHelper.js";
import { UploadedAsset } from "./models/UploadedAsset.js";
import { Profile } from "./models/Profile.js";
import { sanitizeRequestMiddleware } from "./middleware/sanitizeMiddleware.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/authRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigins = [
    ...(process.env.CLIENT_URL || "http://localhost:5173").split(","),
    "http://localhost:5173",
    "http://localhost:5174",
    "https://praveenkumar-ten.vercel.app",
    "https://praveen-eight-blush.vercel.app",
    process.env.RENDER_EXTERNAL_URL,
    process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "",
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "",
  ]
    .map((o) => (o || "").trim().replace(/\/+$/, ""))
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
          callback(null, true);
        } else {
          callback(new Error(`Not allowed by CORS: ${normalizedOrigin}`));
        }
      },
      credentials: true,
    })
  );

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.use(cookieParser());
  app.use(sanitizeRequestMiddleware);

  // Serve uploaded files safely (allow configured portfolio origins to embed PDFs in iframe previews)
  app.use(
    "/uploads",
    (req, res, next) => {
      res.removeHeader("X-Frame-Options");
      if (allowedOrigins.length > 0) {
        res.setHeader(
          "Content-Security-Policy",
          `frame-ancestors 'self' ${allowedOrigins.join(" ")}`
        );
      }
      next();
    },
    express.static(UPLOADS_ROOT, {
      maxAge: "30d",
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
      },
    }),
    async (req, res, next) => {
      try {
        const assetUrl = `/uploads${req.path}`;
        let asset = await UploadedAsset.findOne({ url: assetUrl }).lean();
        if (!asset) {
          const profile = await Profile.findOne({
            singletonKey: "main",
            "resume.fileUrl": assetUrl,
          })
            .select("+resume.fileData")
            .lean();
          if (profile?.resume?.fileData) {
            asset = {
              mimeType: profile.resume.mimeType || "application/pdf",
              data: profile.resume.fileData,
            };
          }
        }
        if (!asset || !asset.data) return next();
        const rawBuf = Buffer.isBuffer(asset.data)
          ? asset.data
          : Buffer.from(asset.data.buffer || asset.data);
        res.setHeader("Content-Type", asset.mimeType || "application/octet-stream");
        res.setHeader("Cache-Control", "public, max-age=2592000");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Length", rawBuf.length);
        return res.send(rawBuf);
      } catch (err) {
        return next(err);
      }
    }
  );

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      success: true,
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes
  app.use("/api", apiRateLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", adminRoutes);

  // Optional production single-server frontend serving
  if (process.env.SERVE_FRONTEND === "true") {
    const distDir = path.resolve(__dirname, "../../dist");
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else if (/\.(webp|png|jpe?g|svg|woff2?)$/i.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=2592000, stale-while-revalidate=86400");
          } else {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      })
    );
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
        return next();
      }
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  try {
    await connectDatabase();
    await ensureSeeded();

    const app = createApp();
    const port = Number(process.env.PORT || 5000);
    app.listen(port, () => {
      console.log(`Portfolio backend server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

// Only auto-start when executed directly (not when imported in tests)
const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  startServer();
}
