const { validationResult } = require("express-validator");
const Category = require("../models/Category");
const { fallbackCategories, syncStore } = require("../config/fallbackData");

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
    const categories = await Category.findAll();
    return res.json(categories);
  } catch (_error) {
    return res.json(fallbackCategories);
  }
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const category = await Category.create(req.body);
    return res.status(201).json(category);
  } catch (_error) {
    const item = { id: nextId(fallbackCategories), nombre: req.body.nombre, descripcion: req.body.descripcion || "" };
    fallbackCategories.unshift(item);
    syncStore();
    return res.status(201).json(item);
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const exists = await Category.findById(req.params.id);
    if (!exists) return res.status(404).json({ message: "Categoria no encontrada." });
    const category = await Category.update(req.params.id, req.body);
    return res.json(category);
  } catch (_error) {
    const idx = fallbackCategories.findIndex((c) => String(c.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Categoria no encontrada." });
    fallbackCategories[idx] = { ...fallbackCategories[idx], ...req.body };
    syncStore();
    return res.json(fallbackCategories[idx]);
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await Category.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Categoria no encontrada." });
    return res.json({ message: "Categoria eliminada." });
  } catch (_error) {
    const idx = fallbackCategories.findIndex((c) => String(c.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Categoria no encontrada." });
    fallbackCategories.splice(idx, 1);
    syncStore();
    return res.json({ message: "Categoria eliminada." });
  }
};
