const express = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/teacherController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(ctrl.getAll));
router.post(
  "/",
  auth,
  role("admin"),
  [
    body("nombre").trim().isLength({ min: 3, max: 140 }).escape(),
    body("materia").trim().isLength({ min: 2, max: 120 }).escape(),
    body("biografia").trim().isLength({ min: 3, max: 1200 }),
    body("especialidad").optional().trim().isLength({ max: 255 }).escape(),
    body("imagen_url").optional().trim().isLength({ max: 255 })
  ],
  asyncHandler(ctrl.create)
);
router.put(
  "/:id",
  auth,
  role("admin"),
  [
    param("id").isInt(),
    body("nombre").trim().isLength({ min: 3, max: 140 }).escape(),
    body("materia").trim().isLength({ min: 2, max: 120 }).escape(),
    body("biografia").trim().isLength({ min: 3, max: 1200 }),
    body("especialidad").optional().trim().isLength({ max: 255 }).escape(),
    body("imagen_url").optional().trim().isLength({ max: 255 })
  ],
  asyncHandler(ctrl.update)
);
router.delete("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.remove));

module.exports = router;
