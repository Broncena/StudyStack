const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, unique: true, maxlength: 20 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  instructor: { type: String, trim: true, maxlength: 100, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);