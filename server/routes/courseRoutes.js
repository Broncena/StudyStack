const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const router = express.Router();

function validateInput(body, updating = false) {
  const required = ["code", "name"];
  if (!updating) {
    for (const field of required) {
      if (typeof body[field] !== "string" || !body[field].trim()) return `${field} is required.`;
    }
  } else {
    for (const field of required) {
      if (field in body && (typeof body[field] !== "string" || !body[field].trim())) return `${field} cannot be empty.`;
    }
    if (!["code", "name", "instructor"].some(field => field in body)) {
      return "Provide at least one field to update.";
    }
  }
  return null;
}

// GET /api/courses
router.get("/", async (req, res, next) => {
  try {
    res.json(await Course.find().sort({ code: 1 }));
  } catch (error) { next(error); }
});

// GET /api/courses/:id
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid course ID." });
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found." });
    res.json(course);
  } catch (error) { next(error); }
});

// POST /api/courses
router.post("/", async (req, res, next) => {
  try {
    const problem = validateInput(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const course = await Course.create({
      code: req.body.code,
      name: req.body.name,
      instructor: req.body.instructor || ""
    });
    res.status(201).json(course);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A course with that code already exists." });
    next(error);
  }
});

// PUT /api/courses/:id
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid course ID." });
    const problem = validateInput(req.body, true);
    if (problem) return res.status(400).json({ message: problem });
    const allowed = ["code", "name", "instructor"];
    const updates = {};
    for (const field of allowed) if (field in req.body) updates[field] = req.body[field];
    const course = await Course.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: "Course not found." });
    res.json(course);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A course with that code already exists." });
    next(error);
  }
});

// DELETE /api/courses/:id
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid course ID." });
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found." });
    res.json({ message: "Course deleted successfully.", deletedCourse: course });
  } catch (error) { next(error); }
});

module.exports = router;