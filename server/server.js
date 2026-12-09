const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/database");
const resourceRoutes = require("./routes/resourceRoutes");
const courseRoutes = require("./routes/courseRoutes"); //added for second model "ethan"

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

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
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Unexpected server error." });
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