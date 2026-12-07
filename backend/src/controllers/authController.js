import { Admin } from "../models/Admin.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getCookieName, getCookieOptions, signAdminToken } from "../middleware/auth.js";
import { logActivity } from "../utils/activityLogger.js";

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select("+passwordHash");

  if (!admin) {
    throw new AppError("Invalid email or password", 401);
  }

  const isValid = await admin.comparePassword(password);
  if (!isValid) {
    throw new AppError("Invalid email or password", 401);
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAdminToken(admin);
  res.cookie(getCookieName(), token, getCookieOptions());

  await logActivity({
    action: "login",
    entityType: "Admin",
    entityId: admin._id,
    summary: `Admin signed in (${admin.email})`,
    adminId: admin._id,
  });

  res.json({
    success: true,
    message: "Signed in successfully",
    data: {
      admin: admin.toSafeJSON(),
      token,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const cookieOpts = getCookieOptions();
  res.clearCookie(getCookieName(), {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
  });

  res.json({
    success: true,
    message: "Signed out successfully",
  });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      admin: req.admin.toSafeJSON(),
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select("+passwordHash");

  const isValid = await admin.comparePassword(currentPassword);
  if (!isValid) {
    throw new AppError("Current password is incorrect", 400);
  }

  admin.passwordHash = await Admin.hashPassword(newPassword);
  admin.tokenVersion += 1;
  await admin.save();

  const token = signAdminToken(admin);
  res.cookie(getCookieName(), token, getCookieOptions());

  await logActivity({
    action: "update",
    entityType: "Admin",
    entityId: admin._id,
    summary: "Updated admin password",
    adminId: admin._id,
  });

  res.json({
    success: true,
    message: "Password updated successfully",
    data: {
      token,
    },
  });
});
