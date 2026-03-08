const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const { fallbackUsers, syncStore } = require("../config/fallbackData");

function checkValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
}

function nextId(arr) {
  return arr.length ? Math.max(...arr.map((x) => Number(x.id) || 0)) + 1 : 1;
}

function normalizeRole(role) {
  const value = String(role || "usuario").trim().toLowerCase();
  return value === "admin" ? "admin" : "usuario";
}

exports.login = async (req, res) => {
  if (!checkValidation(req, res)) return;
  const { username, password } = req.body;

  let user = null;
  let dbAvailable = true;
  try {
    user = await User.findByUsername(username);
  } catch (_error) {
    dbAvailable = false;
  }

  if (!user && !dbAvailable) {
    user = fallbackUsers.find((u) => u.username === username) || null;
  }

  if (!user) return res.status(401).json({ message: "Credenciales invalidas." });

  let isMatch = false;
  if ((user.password || "").startsWith("$2")) {
    isMatch = await bcrypt.compare(password, user.password);
  } else if (password === user.password) {
    isMatch = true;
    if (dbAvailable) {
      const hash = await bcrypt.hash(password, 12);
      await User.updatePassword(user.id, hash);
    }
  }

  if (!isMatch) return res.status(401).json({ message: "Credenciales invalidas." });

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET || "cree_super_secret",
    { expiresIn: "8h" }
  );

  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
};

exports.register = async (req, res) => {
  if (!checkValidation(req, res)) return;
  const { username, email, password, role } = req.body;
  const existing = await User.findByUsername(username);
  if (existing) return res.status(409).json({ message: "Usuario ya existe." });

  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ username, email, password: hash, role: normalizeRole(role) });
  return res.status(201).json(user);
};

exports.getAll = async (_req, res) => {
  try {
    const users = await User.findAll();
    return res.json(users);
  } catch (_error) {
    return res.json(
      fallbackUsers.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        role: u.role,
        created_at: new Date().toISOString()
      }))
    );
  }
};

exports.getById = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.json(user);
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  const { username, email, password, role } = req.body;
  const safeRole = normalizeRole(role);
  try {
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hash, role: safeRole });
    return res.status(201).json(user);
  } catch (_error) {
    const user = { id: nextId(fallbackUsers), username, email, password, role: safeRole };
    fallbackUsers.push(user);
    syncStore();
    return res.status(201).json({ id: user.id, username: user.username, email: user.email, role: user.role });
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  req.body.role = normalizeRole(req.body.role);
  try {
    const user = await User.update(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado." });
    return res.json(user);
  } catch (_error) {
    const idx = fallbackUsers.findIndex((u) => String(u.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Usuario no encontrado." });
    fallbackUsers[idx] = { ...fallbackUsers[idx], ...req.body };
    syncStore();
    return res.json({ id: fallbackUsers[idx].id, username: fallbackUsers[idx].username, email: fallbackUsers[idx].email, role: fallbackUsers[idx].role });
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await User.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Usuario no encontrado." });
    return res.json({ message: "Usuario eliminado." });
  } catch (_error) {
    const idx = fallbackUsers.findIndex((u) => String(u.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Usuario no encontrado." });
    fallbackUsers.splice(idx, 1);
    syncStore();
    return res.json({ message: "Usuario eliminado." });
  }
};
