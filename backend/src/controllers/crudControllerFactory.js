import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLogger.js";
import { deleteUploadedFile } from "../utils/fileHelper.js";
import { invalidatePortfolioCache } from "../utils/portfolioCache.js";

const extractFilesList = (doc, fileFields) => {
  const urls = [];
  for (const field of fileFields) {
    const val = doc[field];
    if (Array.isArray(val)) {
      urls.push(...val.filter(Boolean));
    } else if (typeof val === "string" && val) {
      urls.push(val);
    }
  }
  return urls;
};

export const createCrudHandlers = (config) => {
  const { model: Model, label, searchFields, filterFields, fileFields, hasStatus, sanitizePayload } = config;

  const list = asyncHandler(async (req, res) => {
    const { search = "", sort = "displayOrder", order = "asc", page, limit } = req.query;
    const query = {};

    if (search && searchFields.length > 0) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = searchFields.map((field) => ({ [field]: regex }));
    }

    for (const field of filterFields) {
      if (req.query[field] !== undefined && req.query[field] !== "" && req.query[field] !== "all") {
        if (req.query[field] === "true") query[field] = true;
        else if (req.query[field] === "false") query[field] = false;
        else query[field] = req.query[field];
      }
    }

    const allowedSorts = new Set(["displayOrder", "createdAt", "updatedAt", "name", "title", "proficiency", "rating"]);
    const sortField = allowedSorts.has(sort) ? sort : "displayOrder";
    const sortDir = order === "desc" ? -1 : 1;

    const cursor = Model.find(query).sort({ [sortField]: sortDir, createdAt: -1 });

    if (page && limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
      const [items, total] = await Promise.all([
        cursor.skip((pageNum - 1) * limitNum).limit(limitNum),
        Model.countDocuments(query),
      ]);
      return res.json({
        success: true,
        data: items,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    }

    const items = await cursor;
    res.json({ success: true, data: items, total: items.length });
  });

  const getById = asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) {
      throw new AppError(`${label} not found`, 404);
    }
    res.json({ success: true, data: item });
  });

  const create = asyncHandler(async (req, res) => {
    const payload = sanitizePayload(req.body);
    if (payload.displayOrder === undefined) {
      const count = await Model.countDocuments();
      payload.displayOrder = count;
    }

    const created = await Model.create(payload);
    invalidatePortfolioCache();
    await logActivity({
      action: "create",
      entityType: label,
      entityId: created._id,
      summary: `Created ${label}: ${created.title || created.name || created.position || created.personName || created.platform || created.institutionName || created._id}`,
      adminId: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: `${label} created successfully`,
      data: created,
    });
  });

  const update = asyncHandler(async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) {
      throw new AppError(`${label} not found`, 404);
    }

    const oldFiles = extractFilesList(existing, fileFields);
    const payload = sanitizePayload(req.body);

    const updated = await Model.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    invalidatePortfolioCache();

    const newFiles = new Set(extractFilesList(updated, fileFields));
    for (const oldFile of oldFiles) {
      if (!newFiles.has(oldFile)) {
        await deleteUploadedFile(oldFile);
      }
    }

    await logActivity({
      action: "update",
      entityType: label,
      entityId: updated._id,
      summary: `Updated ${label}: ${updated.title || updated.name || updated.position || updated.personName || updated.platform || updated.institutionName || updated._id}`,
      adminId: req.admin._id,
    });

    res.json({
      success: true,
      message: `${label} updated successfully`,
      data: updated,
    });
  });

  const remove = asyncHandler(async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) {
      throw new AppError(`${label} not found`, 404);
    }

    const filesToDelete = extractFilesList(existing, fileFields);
    await existing.deleteOne();
    invalidatePortfolioCache();

    for (const fileUrl of filesToDelete) {
      await deleteUploadedFile(fileUrl);
    }

    await logActivity({
      action: "delete",
      entityType: label,
      entityId: req.params.id,
      summary: `Deleted ${label}: ${existing.title || existing.name || existing.position || existing.personName || existing.platform || existing.institutionName || req.params.id}`,
      adminId: req.admin._id,
    });

    res.json({
      success: true,
      message: `${label} deleted successfully`,
    });
  });

  const toggleStatus = asyncHandler(async (req, res) => {
    if (!hasStatus) {
      throw new AppError(`${label} does not support draft/publish status`, 400);
    }
    const existing = await Model.findById(req.params.id);
    if (!existing) {
      throw new AppError(`${label} not found`, 404);
    }

    const nextStatus =
      req.body.status && ["published", "draft"].includes(req.body.status)
        ? req.body.status
        : existing.status === "published"
        ? "draft"
        : "published";

    existing.status = nextStatus;
    await existing.save();
    invalidatePortfolioCache();

    await logActivity({
      action: nextStatus === "published" ? "publish" : "unpublish",
      entityType: label,
      entityId: existing._id,
      summary: `${nextStatus === "published" ? "Published" : "Moved to draft"} ${label}: ${existing.title || existing.name || existing.position || existing.personName || existing._id}`,
      adminId: req.admin._id,
    });

    res.json({
      success: true,
      message: `${label} ${nextStatus === "published" ? "published" : "saved as draft"}`,
      data: existing,
    });
  });

  const reorder = asyncHandler(async (req, res) => {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      throw new AppError("orderedIds array is required", 400);
    }

    const bulkOps = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index } },
      },
    }));

    await Model.bulkWrite(bulkOps);
    invalidatePortfolioCache();

    await logActivity({
      action: "reorder",
      entityType: label,
      summary: `Reordered ${orderedIds.length} ${label} entries`,
      adminId: req.admin._id,
    });

    const updatedItems = await Model.find({}).sort({ displayOrder: 1, createdAt: -1 });
    res.json({
      success: true,
      message: `${label} order updated`,
      data: updatedItems,
    });
  });

  return { list, getById, create, update, remove, toggleStatus, reorder };
};
