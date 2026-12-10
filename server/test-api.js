//tests the database

const BASE = "http://localhost:5000/api";
let passed = 0;
let failed = 0;

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
}

function check(name, condition) {
  if (condition) { passed++; console.log("PASS  " + name); }
  else { failed++; console.log("FAIL  " + name); }
}

async function run() {
  //courses
  console.log("\n--- Courses ---");
  let r = await request("GET", "/courses");
  check("Read all courses", r.status === 200 && Array.isArray(r.data));

  r = await request("POST", "/courses", { code: "TEST 9999", name: "Test Course", instructor: "Dr. Test" });
  check("Create a course", r.status === 201 && r.data.code === "TEST 9999");
  const courseId = r.data._id;

  r = await request("GET", "/courses/" + courseId);
  check("Read one course", r.status === 200 && r.data.name === "Test Course");

  r = await request("PUT", "/courses/" + courseId, { instructor: "Dr. Updated" });
  check("Update a course", r.status === 200 && r.data.instructor === "Dr. Updated");

  r = await request("POST", "/courses", { name: "No Code" });
  check("Reject course missing code (400)", r.status === 400);

  r = await request("POST", "/courses", { code: "X".repeat(21), name: "Code too long" });
  check("Reject course code over 20 characters (400)", r.status === 400);

  r = await request("POST", "/courses", { code: "TEST 9999", name: "Duplicate" });

  check("Reject duplicate course code (409)", r.status === 409);

  r = await request("GET", "/courses/abc");
  check("Reject invalid course ID (400)", r.status === 400);

  r = await request("DELETE", "/courses/" + courseId);
  check("Delete a course", r.status === 200);

  r = await request("GET", "/courses/" + courseId);
  check("Deleted course is gone (404)", r.status === 404);

  //resources
  console.log("\n--- Resources ---");
  r = await request("GET", "/resources");
  check("Read all resources", r.status === 200 && Array.isArray(r.data));

  r = await request("POST", "/resources", { title: "Test Guide", courseName: "Test Course", category: "Notes" });
  check("Create a resource", r.status === 201 && r.data.title === "Test Guide");
  const resourceId = r.data._id;

  r = await request("GET", "/resources/" + resourceId);
  check("Read one resource", r.status === 200 && r.data.title === "Test Guide");

  r = await request("PUT", "/resources/" + resourceId, { title: "Updated Guide" });
  check("Update a resource", r.status === 200 && r.data.title === "Updated Guide");

  r = await request("GET", "/resources?search=Updated Guide");
  check("Search resources", r.status === 200 && r.data.some(x => x._id === resourceId));

  r = await request("POST", "/resources", { title: "Missing fields" });
  check("Reject resource missing fields (400)", r.status === 400);

  r = await request("POST", "/resources", { title: "T".repeat(121), courseName: "Test Course", category: "Notes" });
  check("Reject title over 120 characters (400)", r.status === 400);

  r = await request("POST", "/resources", { title: "Bad type", courseName: "Test Course", category: "Notes", description: { oops: true } });
  check("Reject description sent as an object (400)", r.status === 400);

  r = await request("PUT", "/resources/" + resourceId, { description: "D".repeat(1001) });
  check("Reject updating description over 1000 characters (400)", r.status === 400);

  r = await request("DELETE", "/resources/" + resourceId);
  check("Delete a resource", r.status === 200);

  r = await request("GET", "/resources/" + resourceId);
  check("Deleted resource is gone (404)", r.status === 404);

  console.log(`\nDone: ${passed} passed, ${failed} failed`);
}

run().catch(error => {
  console.log("\nCould not reach the API. Is the server running (npm run dev)?");
  console.log(error.message);
});