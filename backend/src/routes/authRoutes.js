import express from "express";
import { login, logout, getCurrentAdmin, changePassword } from "../controllers/authController.js";
import { protectAdmin } from "../middleware/auth.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";
import { validateRequest } from "../middleware/validate.js";
import { loginValidator, changePasswordValidator } from "../validators/authValidator.js";

const router = express.Router();

// Private Admin Auth — intentionally NO public registration route
router.post("/login", loginRateLimiter, loginValidator, validateRequest, login);
router.post("/logout", logout);
router.get("/me", protectAdmin, getCurrentAdmin);
router.put("/password", protectAdmin, changePasswordValidator, validateRequest, changePassword);

export default router;
