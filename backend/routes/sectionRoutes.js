const express = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/sectionController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/public", asyncHandler(ctrl.getAllPublic));
router.get("/", auth, role("admin"), asyncHandler(ctrl.getAll));
router.post(
  "/",
  auth,
  role("admin"),
  [
    body("titulo").trim().isLength({ min: 2, max: 160 }).escape(),
    body("categoria").optional().trim().isLength({ min: 2, max: 120 }).escape(),
    body("contenido").trim().isLength({ min: 3 }),
    body("publicado").optional().isIn(["0", "1", 0, 1, true, false])
  ],
  asyncHandler(ctrl.create)
);
router.put(
  "/:id",
  auth,
  role("admin"),
  [
    param("id").isInt(),
    body("titulo").trim().isLength({ min: 2, max: 160 }).escape(),
    body("categoria").optional().trim().isLength({ min: 2, max: 120 }).escape(),
    body("contenido").trim().isLength({ min: 3 }),
    body("publicado").optional().isIn(["0", "1", 0, 1, true, false])
  ],
  asyncHandler(ctrl.update)
);
router.delete("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.remove));

module.exports = router;
