const path = require("path");
const Image = require("../models/Image");

exports.getAll = async (_req, res) => {
  const images = await Image.findAll();
  res.json(images);
};

exports.upload = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Archivo requerido." });
  }

  const url = `/uploads/${req.file.filename}`;
  const image = await Image.create({
    titulo: req.body.titulo || path.parse(req.file.originalname).name,
    url,
    uploaded_by: req.user?.id || null
  });

  return res.status(201).json(image);
};

exports.remove = async (req, res) => {
  const ok = await Image.delete(req.params.id);
  if (!ok) return res.status(404).json({ message: "Imagen no encontrada." });
  return res.json({ message: "Imagen eliminada de la base de datos." });
};
