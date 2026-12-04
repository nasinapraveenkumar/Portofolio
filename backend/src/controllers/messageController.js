import { Message } from "../models/Message.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLogger.js";

export const listMessages = asyncHandler(async (req, res) => {
  const { status = "all", search = "", sort = "createdAt", order = "desc", page = 1, limit = 20 } = req.query;
  const query = {};

  if (status && status !== "all") {
    query.status = status;
  }

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ name: regex }, { email: regex }, { subject: regex }, { message: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const sortField = ["createdAt", "name", "email", "status"].includes(sort) ? sort : "createdAt";
  const sortDir = order === "asc" ? 1 : -1;

  const [messages, total, unreadCount] = await Promise.all([
    Message.find(query)
      .sort({ [sortField]: sortDir })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Message.countDocuments(query),
    Message.countDocuments({ status: "unread" }),
  ]);

  res.json({
    success: true,
    data: messages,
    unreadCount,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["unread", "read", "archived"].includes(status)) {
    throw new AppError("Invalid message status", 400);
  }

  const msg = await Message.findById(req.params.id);
  if (!msg) {
    throw new AppError("Message not found", 404);
  }

  msg.status = status;
  msg.readAt = status === "read" ? new Date() : msg.readAt;
  await msg.save();

  res.json({
    success: true,
    message: `Message marked as ${status}`,
    data: msg,
  });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const msg = await Message.findByIdAndDelete(req.params.id);
  if (!msg) {
    throw new AppError("Message not found", 404);
  }

  await logActivity({
    action: "delete",
    entityType: "Message",
    entityId: req.params.id,
    summary: `Deleted message from ${msg.name} (${msg.email})`,
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Message deleted successfully",
  });
});
