const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/database");
const resourceRoutes = require("./routes/resourceRoutes");
const courseRoutes = require("./routes/courseRoutes"); //added for second model "ethan"

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map(value => value.trim())
    : true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ message: "StudyStack API is running", resourcesEndpoint: "/api/resources" });
});
app.use("/api/resources", resourceRoutes);
app.use("/api/courses", courseRoutes); //added for second model "ethan"

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});
app.use((err, req, res, next) => {
  // bad data from the client (too long, wrong type) is a 400, not a server problem
  if (err.name === "ValidationError") 
  {
    const problems = Object.values(err.errors).map(problem => problem.message);
    return res.status(400).json({ message: problems.join(" ") });
  }
  if (err.name === "CastError") 
  { return res.status(400).json({ message: `Invalid value for ${err.path}.` }); }

  console.error(err);
  const status = err.status || 500;
  // real server problems get a generic message so internal details never reach the browser.
  // the full error is still in the server log above
  const message = status >= 500 ? "Unexpected server error." : err.message;
  res.status(status).json({ message });
});


async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`StudyStack API listening on port ${PORT}`));
  } catch (error) {
    console.error("Server could not start:", error.message);
    process.exit(1);
  }
}
startServer();