const { validationResult } = require("express-validator");
const Teacher = require("../models/Teacher");
const { fallbackTeachers, syncStore } = require("../config/fallbackData");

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

exports.getAll = async (_req, res) => {
  try {
    const rows = await Teacher.findAll();
    return res.json(rows);
  } catch (_error) {
    return res.json(fallbackTeachers);
  }
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const row = await Teacher.create(req.body);
    return res.status(201).json(row);
  } catch (_error) {
    const row = { id: nextId(fallbackTeachers), ...req.body, created_at: new Date().toISOString() };
    fallbackTeachers.unshift(row);
    syncStore();
    return res.status(201).json(row);
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const exists = await Teacher.findById(req.params.id);
    if (!exists) return res.status(404).json({ message: "Profesor no encontrado." });
    const row = await Teacher.update(req.params.id, req.body);
    return res.json(row);
  } catch (_error) {
    const idx = fallbackTeachers.findIndex((t) => String(t.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Profesor no encontrado." });
    fallbackTeachers[idx] = { ...fallbackTeachers[idx], ...req.body };
    syncStore();
    return res.json(fallbackTeachers[idx]);
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await Teacher.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Profesor no encontrado." });
    return res.json({ message: "Profesor eliminado." });
  } catch (_error) {
    const idx = fallbackTeachers.findIndex((t) => String(t.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Profesor no encontrado." });
    fallbackTeachers.splice(idx, 1);
    syncStore();
    return res.json({ message: "Profesor eliminado." });
  }
};
