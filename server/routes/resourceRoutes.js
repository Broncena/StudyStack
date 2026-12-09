const express = require("express");
const mongoose = require("mongoose");
const Resource = require("../models/Resource");
const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function validateInput(body, updating = false) {
  const required = ["title", "courseName", "category"];
  if (!updating) {
    for (const field of required) {
      if (typeof body[field] !== "string" || !body[field].trim()) return `${field} is required.`;
    }
  } else {
    for (const field of required) {
      if (field in body && (typeof body[field] !== "string" || !body[field].trim())) return `${field} cannot be empty.`;
    }
    if (!["title", "courseName", "category", "description", "content", "url"].some(field => field in body)) {
      return "Provide at least one field to update.";
    }
  }
  if (body.url) {
    try {
      const parsed = new URL(body.url);
      if (!["http:", "https:"].includes(parsed.protocol)) return "URL must use http:// or https://.";
    } catch {
      return "Please provide a valid resource URL.";
    }
  }
  return null;
}

// GET /api/resources?search=...&course=...&category=...
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const { search, course, category } = req.query;
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = ["title", "courseName", "category", "description", "content"].map(field => ({ [field]: regex }));
    }
    if (course) filter.courseName = new RegExp(`^${escapeRegex(String(course).trim())}$`, "i");
    if (category) filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
    res.json(await Resource.find(filter).sort({ submittedAt: -1 }));
  } catch (error) { next(error); }
});

// GET /api/resources/:id
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid resource ID." });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: "Resource not found." });
    res.json(resource);
  } catch (error) { next(error); }
});

// POST /api/resources
router.post("/", async (req, res, next) => {
  try {
    const problem = validateInput(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const resource = await Resource.create({
      title: req.body.title,
      courseName: req.body.courseName,
      category: req.body.category,
      description: req.body.description || "",
      content: req.body.content || "",
      url: req.body.url || ""
    });
    res.status(201).json(resource);
  } catch (error) { next(error); }
});

// PUT /api/resources/:id
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid resource ID." });
    const problem = validateInput(req.body, true);
    if (problem) return res.status(400).json({ message: problem });
    const allowed = ["title", "courseName", "category", "description", "content", "url"];
    const updates = {};
    for (const field of allowed) if (field in req.body) updates[field] = req.body[field];
    const resource = await Resource.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    if (!resource) return res.status(404).json({ message: "Resource not found." });
    res.json(resource);
  } catch (error) { next(error); }
});

// DELETE /api/resources/:id
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid resource ID." });
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ message: "Resource not found." });
    res.json({ message: "Resource deleted successfully.", deletedResource: resource });
  } catch (error) { next(error); }
});

module.exports = router;
