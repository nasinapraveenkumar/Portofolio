import { ActivityLog } from "../models/ActivityLog.js";

export const logActivity = async ({ action, entityType, entityId = "", summary, adminId = null }) => {
  try {
    await ActivityLog.create({
      action,
      entityType,
      entityId: entityId ? String(entityId) : "",
      summary,
      adminId,
    });
  } catch (err) {
    console.error("Activity logging failed:", err.message);
  }
};
