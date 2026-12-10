const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  // uppercase makes "cs 1050" and "CS 1050" the same code, so the unique check can't be dodged by capitalization
  code: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 20 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  instructor: { type: String, trim: true, maxlength: 100, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);