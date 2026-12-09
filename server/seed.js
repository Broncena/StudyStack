//fills database with sample courses. run with: npm run seed. DELETES ALL EXISTING COURSES AND RESOURCES (ethan)
const mongoose = require("mongoose");
require("dotenv").config();
const Course = require("./models/Course");
const Resource = require("./models/Resource");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  await Course.deleteMany({});
  await Resource.deleteMany({});

  await Course.insertMany([
    { code: "BIO 1010", name: "Biology 101", instructor: "Dr. Patel" },
    { code: "CS 1050", name: "Intro to Programming", instructor: "Dr. Nguyen" },
    { code: "MATH 1500", name: "Calculus I", instructor: "Dr. Brooks" }
  ]);

  await Resource.insertMany([
    { title: "Chapter 1 Study Guide", courseName: "Biology 101", category: "Study Guide" },
    { title: "Loops and Functions Notes", courseName: "Intro to Programming", category: "Notes" },
    { title: "Derivative Rules Cheat Sheet", courseName: "Calculus I", category: "Study Guide" }
  ]);

  console.log("Seed data added");
  await mongoose.disconnect();
}

seed();