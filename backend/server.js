require("dotenv").config();
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const pool = require("./config/db");

const postRoutes = require("./routes/postRoutes");
const userRoutes = require("./routes/userRoutes");
const eventRoutes = require("./routes/eventRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const imageRoutes = require("./routes/imageRoutes");
const sectionRoutes = require("./routes/sectionRoutes");
const teacherRoutes = require("./routes/teacherRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    skip: (req) => {
      const ip = req.ip || req.socket?.remoteAddress || "";
      return ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1";
    }
  })
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/teachers", teacherRoutes);

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.json({ status: "ok", service: "CREE API", database: "up" });
  } catch (_error) {
    return res.status(503).json({ status: "degraded", service: "CREE API", database: "down" });
  }
});

app.use("/blog-cree/assets", express.static(path.join(__dirname, "..", "assets")));
app.use("/blog-cree/admin", express.static(path.join(__dirname, "..", "admin")));
app.use("/blog-cree", express.static(path.join(__dirname, "..", "frontend")));

app.get("/", (_req, res) => {
  res.redirect("/blog-cree/index.html");
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

app.use((error, _req, res, _next) => {
  if (error?.message === "Formato no permitido.") {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: "Error interno del servidor." });
});

app.listen(PORT, () => {
  console.log(`Servidor CREE activo en http://localhost:${PORT}/blog-cree/index.html`);
});
