//fills database with sample courses. run with: npm run seed. DELETES ALL EXISTING COURSES AND RESOURCES (ethan)
const mongoose = require("mongoose");
require("dotenv").config();
const Course = require("./models/Course");
const Resource = require("./models/Resource");
const readline = require("readline");

// shows which database is about to be wiped and waits for the user to type yes.
// passing --yes on the command line skips the question, for scripts
function confirmWipe() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("MONGODB_URI is missing. Add it to your .env file.");
    return Promise.resolve(false);
  }

  // only the host and database name get printed, never the username or password
  let where = "the database in MONGODB_URI";
  try {
    const target = new URL(uri);
    const database = target.pathname.replace("/", "") || "default database";
    where = `"${database}" on ${target.hostname}`;
  } catch {
    // the address isn't one URL can read, so the generic wording above stays
  }
  console.log(`This will DELETE all courses and resources in ${where}.`);

  if (process.argv.includes("--yes")) {
    return Promise.resolve(true);
  }
  const questions = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    questions.question("Type yes to continue: ", answer => {
      questions.close();
      resolve(answer.trim().toLowerCase() === "yes");
    });
  });
}

async function seed() {
  const confirmed = await confirmWipe();
  if (!confirmed) {
    console.log("Cancelled. Nothing was changed.");
    return;
  }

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