const { validationResult } = require("express-validator");
const Section = require("../models/Section");
const { fallbackSections, syncStore } = require("../config/fallbackData");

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

exports.getAllPublic = async (_req, res) => {
  try {
    const rows = await Section.findAllPublic();
    return res.json(rows);
  } catch (_error) {
    return res.json(fallbackSections.filter((s) => Number(s.publicado) === 1));
  }
};

exports.getAll = async (_req, res) => {
  try {
    const rows = await Section.findAll();
    return res.json(rows);
  } catch (_error) {
    return res.json(fallbackSections);
  }
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  const payload = {
    titulo: req.body.titulo,
    categoria: req.body.categoria || "General",
    contenido: req.body.contenido,
    publicado: Number(req.body.publicado) === 1 || req.body.publicado === true || req.body.publicado === "1",
    created_by: req.user?.id || null
  };
  try {
    const row = await Section.create(payload);
    return res.status(201).json(row);
  } catch (_error) {
    const row = {
      id: nextId(fallbackSections),
      ...payload,
      publicado: payload.publicado ? 1 : 0,
      created_at: new Date().toISOString()
    };
    fallbackSections.unshift(row);
    syncStore();
    return res.status(201).json(row);
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  const payload = {
    titulo: req.body.titulo,
    categoria: req.body.categoria || "General",
    contenido: req.body.contenido,
    publicado: Number(req.body.publicado) === 1 || req.body.publicado === true || req.body.publicado === "1"
  };
  try {
    const row = await Section.update(req.params.id, payload);
    if (!row) return res.status(404).json({ message: "Seccion no encontrada." });
    return res.json(row);
  } catch (_error) {
    const idx = fallbackSections.findIndex((s) => String(s.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Seccion no encontrada." });
    fallbackSections[idx] = { ...fallbackSections[idx], ...payload, publicado: payload.publicado ? 1 : 0 };
    syncStore();
    return res.json(fallbackSections[idx]);
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await Section.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Seccion no encontrada." });
    return res.json({ message: "Seccion eliminada." });
  } catch (_error) {
    const idx = fallbackSections.findIndex((s) => String(s.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Seccion no encontrada." });
    fallbackSections.splice(idx, 1);
    syncStore();
    return res.json({ message: "Seccion eliminada." });
  }
};
