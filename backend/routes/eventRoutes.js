const express = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/eventController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");
const optionalAuth = require("../middleware/optionalAuth");

const router = express.Router();

router.get("/", asyncHandler(ctrl.getAll));
router.get("/:id/comments", [param("id").isInt()], asyncHandler(ctrl.getComments));
router.post(
  "/:id/comments",
  auth,
  [param("id").isInt(), body("contenido").trim().isLength({ min: 1, max: 500 })],
  asyncHandler(ctrl.addComment)
);
router.get("/:id/likes", optionalAuth, [param("id").isInt()], asyncHandler(ctrl.getLikes));
router.post("/:id/likes/toggle", auth, [param("id").isInt()], asyncHandler(ctrl.toggleLike));
router.get("/:id", [param("id").isInt()], asyncHandler(ctrl.getById));
router.post(
  "/",
  auth,
  role("admin"),
  [
    body("titulo").trim().isLength({ min: 2, max: 180 }).escape(),
    body("descripcion").trim().isLength({ min: 3 }),
    body("fecha_evento").isISO8601(),
    body("lugar").optional().trim().isLength({ max: 180 }).escape(),
    body("imagen_url").optional().trim().isLength({ max: 255 }).escape()
  ],
  asyncHandler(ctrl.create)
);
router.put(
  "/:id",
  auth,
  role("admin"),
  [
    param("id").isInt(),
    body("titulo").trim().isLength({ min: 2, max: 180 }).escape(),
    body("descripcion").trim().isLength({ min: 3 }),
    body("fecha_evento").isISO8601(),
    body("lugar").optional().trim().isLength({ max: 180 }).escape(),
    body("imagen_url").optional().trim().isLength({ max: 255 }).escape()
  ],
  asyncHandler(ctrl.update)
);
router.delete("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.remove));

module.exports = router;


