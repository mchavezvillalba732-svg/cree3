const express = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/userController");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
  "/login",
  [body("username").trim().isLength({ min: 1, max: 60 }).escape(), body("password").isLength({ min: 4 })],
  asyncHandler(ctrl.login)
);
router.post(
  "/register",
  auth,
  role("admin"),
  [
    body("username").trim().isLength({ min: 3, max: 60 }).escape(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 4 }),
    body("role").optional().trim().toLowerCase().isIn(["admin", "usuario"])
  ],
  asyncHandler(ctrl.register)
);

router.get("/", auth, role("admin"), asyncHandler(ctrl.getAll));
router.get("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.getById));
router.post(
  "/",
  auth,
  role("admin"),
  [
    body("username").trim().isLength({ min: 3, max: 60 }).escape(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 4 }),
    body("role").optional().trim().toLowerCase().isIn(["admin", "usuario"])
  ],
  asyncHandler(ctrl.create)
);
router.put(
  "/:id",
  auth,
  role("admin"),
  [
    param("id").isInt(),
    body("username").trim().isLength({ min: 3, max: 60 }).escape(),
    body("email").isEmail().normalizeEmail(),
    body("role").optional().trim().toLowerCase().isIn(["admin", "usuario"])
  ],
  asyncHandler(ctrl.update)
);
router.delete("/:id", auth, role("admin"), [param("id").isInt()], asyncHandler(ctrl.remove));

module.exports = router;


