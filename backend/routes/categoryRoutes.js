const express = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/categoryController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(ctrl.getAll));
router.post(
  "/",
  auth,
  role("admin"),
  [body("nombre").trim().isLength({ min: 3, max: 120 }).escape(), body("descripcion").optional().trim().isLength({ max: 255 }).escape()],
  asyncHandler(ctrl.create)
);
router.put(
  "/:id",
  auth,
  role("admin"),
  [param("id").isInt(), body("nombre").trim().isLength({ min: 3, max: 120 }).escape(), body("descripcion").optional().trim().isLength({ max: 255 }).escape()],
  asyncHandler(ctrl.update)
);
router.delete("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.remove));

module.exports = router;


