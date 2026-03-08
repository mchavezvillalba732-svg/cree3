const express = require("express");
const multer = require("multer");
const path = require("path");
const ctrl = require("../controllers/imageController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (_req, file, cb) => {
    const clean = file.originalname.replace(/\s+/g, "_");
    cb(null, `${Date.now()}_${clean}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(new Error("Formato no permitido."));
    }
    return cb(null, true);
  }
});

const router = express.Router();

router.get("/", asyncHandler(ctrl.getAll));
router.post("/", auth, role("admin"), upload.single("image"), asyncHandler(ctrl.upload));
router.delete("/:id", auth, role("admin"), asyncHandler(ctrl.remove));

module.exports = router;


