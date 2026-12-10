#!/usr/bin/env bash
# adds 3 commits (validation, uppercase codes + seed prompt, port + README) on top of front-end-cleanup
# run from the StudyStack repo root:  bash apply_three_commits.sh
set -e
if [ ! -f client/src/helpers.js ]; then
  echo "run this from the StudyStack repo root, on the front-end-cleanup branch (client/src/helpers.js is missing)"
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "working tree is not clean. commit or stash first."
  exit 1
fi
echo "branch: $(git rev-parse --abbrev-ref HEAD)"
TMP="$(mktemp -d)"
cat > "$TMP/p1.patch" <<'PATCH_EOF_1'
diff --git a/server/server.js b/server/server.js
index 498747c..8beee1e 100644
--- a/server/server.js
+++ b/server/server.js
@@ -27,8 +27,21 @@ app.use((req, res) => {
   res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
 });
 app.use((err, req, res, next) => {
+  // bad data from the client (too long, wrong type) is a 400, not a server problem
+  if (err.name === "ValidationError") {
+    const problems = Object.values(err.errors).map(problem => problem.message);
+    return res.status(400).json({ message: problems.join(" ") });
+  }
+  if (err.name === "CastError") {
+    return res.status(400).json({ message: `Invalid value for ${err.path}.` });
+  }
+
   console.error(err);
-  res.status(err.status || 500).json({ message: err.message || "Unexpected server error." });
+  const status = err.status || 500;
+  // real server problems get a generic message so internal details never reach the browser.
+  // the full error is still in the server log above
+  const message = status >= 500 ? "Unexpected server error." : err.message;
+  res.status(status).json({ message });
 });
 
 async function startServer() {
diff --git a/server/test-api.js b/server/test-api.js
index ffb4ce9..4c88c44 100644
--- a/server/test-api.js
+++ b/server/test-api.js
@@ -37,6 +37,9 @@ async function run() {
   r = await request("POST", "/courses", { name: "No Code" });
   check("Reject course missing code (400)", r.status === 400);
 
+  r = await request("POST", "/courses", { code: "X".repeat(21), name: "Code too long" });
+  check("Reject course code over 20 characters (400)", r.status === 400);
+
   r = await request("POST", "/courses", { code: "TEST 9999", name: "Duplicate" });
   check("Reject duplicate course code (409)", r.status === 409);
 
@@ -70,6 +73,15 @@ async function run() {
   r = await request("POST", "/resources", { title: "Missing fields" });
   check("Reject resource missing fields (400)", r.status === 400);
 
+  r = await request("POST", "/resources", { title: "T".repeat(121), courseName: "Test Course", category: "Notes" });
+  check("Reject title over 120 characters (400)", r.status === 400);
+
+  r = await request("POST", "/resources", { title: "Bad type", courseName: "Test Course", category: "Notes", description: { oops: true } });
+  check("Reject description sent as an object (400)", r.status === 400);
+
+  r = await request("PUT", "/resources/" + resourceId, { description: "D".repeat(1001) });
+  check("Reject updating description over 1000 characters (400)", r.status === 400);
+
   r = await request("DELETE", "/resources/" + resourceId);
   check("Delete a resource", r.status === 200);
 
PATCH_EOF_1
git apply --index "$TMP/p1.patch"
git commit -q -m 'Return 400 for invalid input and hide internal error details

Bad data from the client (too long, wrong type) now returns 400 instead of 500.
Real server errors send a generic message; details stay in the server log.
Added test-api cases for the new 400 responses.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WvrKKWFghAQQADgwKZ8i9Y'
echo "commit 1 done"
cat > "$TMP/p2.patch" <<'PATCH_EOF_2'
diff --git a/server/README.md b/server/README.md
index 6b86e5c..2c9abb4 100644
--- a/server/README.md
+++ b/server/README.md
@@ -58,9 +58,13 @@ Base URL: `http://localhost:5000/api/courses`
 | DELETE | `/api/courses/:id` | Delete a course |
 
 ## Seed Data
-Run `npm run seed` to load samplle courses and resources.
+Run `npm run seed` to load sample courses and resources.
 WARNING: DOES DELETE ALL EXISTING DATA FIRST
 
+The script prints which database it is about to wipe and waits for you to type `yes`. Anything else cancels and changes nothing. To skip the question in a script, run `npm run seed -- --yes`.
+
+Course codes are always saved in uppercase, so `cs 1050` and `CS 1050` count as the same code.
+
 ## Testing
 with server running, open a second terminal and run `node test-api.js` to test create, read, update, and error handling.
 
diff --git a/server/models/Course.js b/server/models/Course.js
index 34f8703..605e52a 100644
--- a/server/models/Course.js
+++ b/server/models/Course.js
@@ -1,7 +1,8 @@
 const mongoose = require("mongoose");
 
 const courseSchema = new mongoose.Schema({
-  code: { type: String, required: true, trim: true, unique: true, maxlength: 20 },
+  // uppercase makes "cs 1050" and "CS 1050" the same code, so the unique check can't be dodged by capitalization
+  code: { type: String, required: true, trim: true, uppercase: true, unique: true, maxlength: 20 },
   name: { type: String, required: true, trim: true, maxlength: 100 },
   instructor: { type: String, trim: true, maxlength: 100, default: "" }
 }, { timestamps: true });
diff --git a/server/seed.js b/server/seed.js
index 1994b9b..2ab3985 100644
--- a/server/seed.js
+++ b/server/seed.js
@@ -3,8 +3,47 @@ const mongoose = require("mongoose");
 require("dotenv").config();
 const Course = require("./models/Course");
 const Resource = require("./models/Resource");
+const readline = require("readline");
+
+// shows which database is about to be wiped and waits for the user to type yes.
+// passing --yes on the command line skips the question, for scripts
+function confirmWipe() {
+  const uri = process.env.MONGODB_URI;
+  if (!uri) {
+    console.log("MONGODB_URI is missing. Add it to your .env file.");
+    return Promise.resolve(false);
+  }
+
+  // only the host and database name get printed, never the username or password
+  let where = "the database in MONGODB_URI";
+  try {
+    const target = new URL(uri);
+    const database = target.pathname.replace("/", "") || "default database";
+    where = `"${database}" on ${target.hostname}`;
+  } catch {
+    // the address isn't one URL can read, so the generic wording above stays
+  }
+  console.log(`This will DELETE all courses and resources in ${where}.`);
+
+  if (process.argv.includes("--yes")) {
+    return Promise.resolve(true);
+  }
+  const questions = readline.createInterface({ input: process.stdin, output: process.stdout });
+  return new Promise(resolve => {
+    questions.question("Type yes to continue: ", answer => {
+      questions.close();
+      resolve(answer.trim().toLowerCase() === "yes");
+    });
+  });
+}
 
 async function seed() {
+  const confirmed = await confirmWipe();
+  if (!confirmed) {
+    console.log("Cancelled. Nothing was changed.");
+    return;
+  }
+
   await mongoose.connect(process.env.MONGODB_URI);
 
   await Course.deleteMany({});
PATCH_EOF_2
git apply --index "$TMP/p2.patch"
git commit -q -m 'Save course codes in uppercase and confirm before the seed script wipes data

Course codes are stored uppercase so cs1050 and CS1050 cannot both exist.
npm run seed now shows which database it will wipe and waits for yes (or --yes).

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WvrKKWFghAQQADgwKZ8i9Y'
echo "commit 2 done"
cat > "$TMP/p3.patch" <<'PATCH_EOF_3'
diff --git a/README.md b/README.md
index 34a063e..4bcc8a2 100644
--- a/README.md
+++ b/README.md
@@ -5,30 +5,30 @@ A MERN web app for sharing course resources
 ## Team Members and roles
 - Ethan Bittle - backend (MongoDB set up, Course Mongoose model, seed data) frontend (React app setup with vite)
 - Tristan Gibson - create Node.js
-- Hunter McCall -
+- Hunter McCall - front end (cleanup pass, shared helpers, code comments), back end (input validation and error handling), database (uppercase course codes, seed confirmation)
 - Bronson Juette -
 
 # Video Presentation
 
+YouTube link: TODO add the link before submitting
+
+Slide deck: TODO add the file name (the deck is included in the submission zip and referenced in the video)
+
 ## How to Run
 
-1. In `server`, run `npm install`. If `.env` does not exist, copy `.env.example` to `.env`. Add a valid `MONGODB_URI` and set:
+1. In `server`, run `npm install`. If `.env` does not exist, copy `.env.example` to `.env` and add a valid `MONGODB_URI`. The example already sets the other two values:
 
    ```env
    PORT=5001
    CLIENT_ORIGIN=http://localhost:5173
    ```
 
-2. In `client`, run `npm install`. Create `.env.local` if it does not exist and add:
-
-   ```env
-   VITE_API_URL=http://localhost:5001/api
-   ```
+2. In `client`, run `npm install`. No setup is needed, because the client talks to `http://localhost:5001/api` by default. To use a different server address, copy `.env.example` to `.env.local` and change `VITE_API_URL`.
 
 3. In a terminal in `server`, run `npm run dev`.
 4. In a separate terminal in `client`, run `npm run dev`.
 5. Open [http://localhost:5173](http://localhost:5173).
 
-Optional: run `npm run seed` from `server` to load sample data. This deletes all existing courses and resources first.
+Optional: run `npm run seed` from `server` to load sample data. This deletes all existing courses and resources first, so it shows which database it will wipe and waits for you to type `yes`.
 
 Port 5001 avoids the port 5000 conflict with AirPlay on macOS. Restart the servers after changing environment files.
diff --git a/client/.env.example b/client/.env.example
new file mode 100644
index 0000000..f8a055c
--- /dev/null
+++ b/client/.env.example
@@ -0,0 +1 @@
+VITE_API_URL=http://localhost:5001/api
diff --git a/client/src/api.js b/client/src/api.js
index 2265afe..2d995fd 100644
--- a/client/src/api.js
+++ b/client/src/api.js
@@ -3,7 +3,7 @@ import axios from 'axios'
 // one axios instance that every page uses, so the server address is only set in this spot.
 // VITE_API_URL comes from client/.env.local, and the fallback is the local server
 const api = axios.create({
-  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
+  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
   timeout: 10000,
 })
 
diff --git a/server/.env.example b/server/.env.example
index df283bc..7136af9 100644
--- a/server/.env.example
+++ b/server/.env.example
@@ -1,3 +1,3 @@
-PORT=5000
+PORT=5001
 MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/studystack?retryWrites=true&w=majority
 CLIENT_ORIGIN=http://localhost:5173
\ No newline at end of file
diff --git a/server/README.md b/server/README.md
index 2c9abb4..2b9ed42 100644
--- a/server/README.md
+++ b/server/README.md
@@ -13,7 +13,7 @@ Node.js/Express REST API for the StudyStack course resource sharing application.
 4. Replace `MONGODB_URI` with your MongoDB connection string. Keep credentials private.
 5. Set `CLIENT_ORIGIN` to your React app's origin (Vite commonly uses `http://localhost:5173`; Create React App commonly uses `http://localhost:3000`).
 6. Run `npm run dev` to start the development server, or `npm start`.
-7. Visit `http://localhost:5000/` to check that the API is running.
+7. Visit `http://localhost:5001/` to check that the API is running.
 
 ## Resource fields
 - `title` (required)
@@ -25,7 +25,7 @@ Node.js/Express REST API for the StudyStack course resource sharing application.
 - `submittedAt` (automatically set)
 
 ## API endpoints
-Base URL: `http://localhost:5000/api/resources`
+Base URL: `http://localhost:5001/api/resources`
 
 | Method | Endpoint | Purpose |
 |---|---|---|
@@ -47,7 +47,7 @@ Base URL: `http://localhost:5000/api/resources`
 -`instructor`
 
 ## Course endpoints
-Base URL: `http://localhost:5000/api/courses`
+Base URL: `http://localhost:5001/api/courses`
 
 | Method | Endpoint | Purpose |
 |---|---|---|
@@ -83,7 +83,7 @@ with server running, open a second terminal and run `node test-api.js` to test c
 ## Example Axios usage in React
 ```js
 import axios from "axios";
-const API = "http://localhost:5000/api/resources";
+const API = "http://localhost:5001/api/resources";
 
 const allResources = await axios.get(API);
 const matches = await axios.get(API, { params: { search: "biology", category: "Study Guide" } });
diff --git a/server/server.js b/server/server.js
index 8beee1e..736d5f7 100644
--- a/server/server.js
+++ b/server/server.js
@@ -7,7 +7,7 @@ const courseRoutes = require("./routes/courseRoutes"); //added for second model
 
 dotenv.config();
 const app = express();
-const PORT = process.env.PORT || 5000;
+const PORT = process.env.PORT || 5001;
 
 app.use(cors({
   origin: process.env.CLIENT_ORIGIN
diff --git a/server/test-api.js b/server/test-api.js
index 4c88c44..2d77e87 100644
--- a/server/test-api.js
+++ b/server/test-api.js
@@ -1,6 +1,8 @@
 //tests the database
+require("dotenv").config();
 
-const BASE = "http://localhost:5000/api";
+// uses the same PORT as the server (from .env), or set API_URL to test a different address
+const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 5001}/api`;
 let passed = 0;
 let failed = 0;
 
PATCH_EOF_3
git apply --index "$TMP/p3.patch"
git commit -q -m 'Use port 5001 everywhere and update README

One default port (5001) in the server, test script, client and docs.
Added client/.env.example. README now has roles, video and slide deck slots,
simpler run steps and a seed note.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WvrKKWFghAQQADgwKZ8i9Y'
echo "commit 3 done"
rm -rf "$TMP"
git log --oneline -4
echo "now run: git push"
