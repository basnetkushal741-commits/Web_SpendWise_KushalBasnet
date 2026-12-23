import path from "node:path";
import { AppError } from "../utils/AppError.js";
import { validateResource } from "../utils/validator.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import * as Resource from "../models/resourceModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid resource id", 400);
  }
  return id;
}

function safeFileName(value) {
  return String(value || "guide.pdf")
    .replace(/[^\w.\- ]+/g, "")
    .trim()
    .slice(0, 140) || "guide.pdf";
}

export async function listResources(req, res) {
  const { category, search } = req.query;
  res.json(await Resource.findAll({ category, search }));
}

export async function getResourceById(req, res) {
  const resource = await Resource.findById(parseId(req.params.id));
  if (!resource) {
    throw new AppError("Guide not found", 404);
  }
  res.json(resource);
}

export async function createResource(req, res) {
  const error = validateResource(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const resource = await Resource.create({
    title: req.body.title.trim(),
    summary: req.body.summary.trim(),
    category: req.body.category,
    createdBy: req.user.id,
  });
  res.status(201).json(resource);
}

export async function updateResource(req, res) {
  const id = parseId(req.params.id);
  const error = validateResource(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const resource = await Resource.update(id, {
    title: req.body.title.trim(),
    summary: req.body.summary.trim(),
    category: req.body.category,
  });
  if (!resource) {
    throw new AppError("Guide not found", 404);
  }
  res.json(resource);
}

export async function deleteResource(req, res) {
  const removed = await Resource.remove(parseId(req.params.id));
  if (!removed) {
    throw new AppError("Guide not found", 404);
  }
  await removeUpload(removed.file_path);
  res.json({ message: "Guide deleted", resource: removed.resource });
}

export async function uploadResourceFile(req, res) {
  if (!req.file) {
    throw new AppError("Choose a PDF file to upload", 400);
  }
  const newPath = `documents/${req.file.filename}`;
  try {
    const id = parseId(req.params.id);
    const existing = await Resource.findRawById(id);
    if (!existing) {
      throw new AppError("Guide not found", 404);
    }
    const displayName = safeFileName(
      req.file.originalname || `${existing.title}.pdf`,
    );
    const resource = await Resource.setFile(id, newPath, displayName);
    await removeUpload(existing.file_path);
    res.json({ message: "PDF uploaded", resource });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteResourceFile(req, res) {
  const id = parseId(req.params.id);
  const existing = await Resource.findRawById(id);
  if (!existing) {
    throw new AppError("Guide not found", 404);
  }
  const resource = await Resource.setFile(id, null, null);
  await removeUpload(existing.file_path);
  res.json({ message: "PDF removed", resource });
}

export async function downloadResourceFile(req, res, next) {
  const existing = await Resource.findRawById(parseId(req.params.id));
  if (!existing) {
    throw new AppError("Guide not found", 404);
  }
  if (!existing.file_path) {
    throw new AppError("This guide has no PDF attached", 404);
  }
  const downloadName = safeFileName(
    existing.file_name || `guide-${existing.id}${path.extname(existing.file_path)}`,
  );
  res.sendFile(
    uploadPath(existing.file_path),
    {
      headers: {
        "Content-Disposition": `inline; filename="${downloadName}"`,
      },
    },
    (err) => {
      if (err && !res.headersSent) {
        next(new AppError("File not found", 404));
      }
    },
  );
}
