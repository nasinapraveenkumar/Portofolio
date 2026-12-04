import { connectDatabase } from "../backend/src/config/database.js";
import { ensureSeeded } from "../backend/src/scripts/seedData.js";
import { createApp } from "../backend/src/server.js";

const app = createApp();

let initPromise = null;

const ensureInitialized = async () => {
  if (!process.env.MONGODB_URI) {
    const err = new Error(
      "MONGODB_URI is not configured. Add MONGODB_URI in Vercel Project Settings → Environment Variables."
    );
    err.statusCode = 503;
    throw err;
  }

  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await ensureSeeded();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  await initPromise;
};

export default async function handler(req, res) {
  if (req.url === "/api/health") {
    return app(req, res);
  }

  try {
    await ensureInitialized();
    return app(req, res);
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: err.message || "Database initialization failed",
    });
  }
}
