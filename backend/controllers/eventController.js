const { validationResult } = require("express-validator");
const Event = require("../models/Event");
const EventComment = require("../models/EventComment");
const EventLike = require("../models/EventLike");
const { fallbackEvents, fallbackEventComments, fallbackEventLikes, syncStore } = require("../config/fallbackData");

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
    const events = await Event.findAll();
    return res.json(events);
  } catch (_error) {
    return res.json(fallbackEvents);
  }
};

exports.getById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Evento no encontrado." });
    return res.json(event);
  } catch (_error) {
    const event = fallbackEvents.find((e) => String(e.id) === String(req.params.id));
    if (!event) return res.status(404).json({ message: "Evento no encontrado." });
    return res.json(event);
  }
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const event = await Event.create(req.body);
    return res.status(201).json(event);
  } catch (_error) {
    const item = {
      id: nextId(fallbackEvents),
      titulo: req.body.titulo,
      descripcion: req.body.descripcion,
      fecha_evento: req.body.fecha_evento,
      lugar: req.body.lugar || "",
      imagen_url: req.body.imagen_url || ""
    };
    fallbackEvents.unshift(item);
    syncStore();
    return res.status(201).json(item);
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const exists = await Event.findById(req.params.id);
    if (!exists) return res.status(404).json({ message: "Evento no encontrado." });
    const event = await Event.update(req.params.id, req.body);
    return res.json(event);
  } catch (_error) {
    const idx = fallbackEvents.findIndex((e) => String(e.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Evento no encontrado." });
    fallbackEvents[idx] = { ...fallbackEvents[idx], ...req.body };
    syncStore();
    return res.json(fallbackEvents[idx]);
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await Event.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Evento no encontrado." });
    return res.json({ message: "Evento eliminado." });
  } catch (_error) {
    const idx = fallbackEvents.findIndex((e) => String(e.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Evento no encontrado." });
    fallbackEvents.splice(idx, 1);
    syncStore();
    return res.json({ message: "Evento eliminado." });
  }
};

exports.getComments = async (req, res) => {
  try {
    const rows = await EventComment.findByEvent(req.params.id);
    return res.json(rows);
  } catch (_error) {
    return res.json(
      fallbackEventComments
        .filter((c) => String(c.evento_id) === String(req.params.id))
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    );
  }
};

exports.addComment = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const row = await EventComment.create({
      contenido: req.body.contenido,
      usuario_id: req.user.id,
      evento_id: Number(req.params.id)
    });
    return res.status(201).json(row);
  } catch (_error) {
    const row = {
      id: nextId(fallbackEventComments),
      contenido: req.body.contenido,
      usuario_id: req.user.id,
      username: req.user.username,
      evento_id: Number(req.params.id),
      created_at: new Date().toISOString()
    };
    fallbackEventComments.unshift(row);
    syncStore();
    return res.status(201).json(row);
  }
};

exports.getLikes = async (req, res) => {
  const eventId = Number(req.params.id);
  try {
    const count = await EventLike.countByEvent(eventId);
    let liked = false;
    if (req.user?.id) liked = await EventLike.isLikedByUser(eventId, req.user.id);
    return res.json({ count, liked });
  } catch (_error) {
    const likes = fallbackEventLikes.filter((l) => Number(l.evento_id) === eventId);
    const liked = req.user?.id ? likes.some((l) => Number(l.usuario_id) === Number(req.user.id)) : false;
    return res.json({ count: likes.length, liked });
  }
};

exports.toggleLike = async (req, res) => {
  const eventId = Number(req.params.id);
  const userId = Number(req.user.id);
  try {
    const result = await EventLike.toggle(eventId, userId);
    const count = await EventLike.countByEvent(eventId);
    return res.json({ liked: result.liked, count });
  } catch (_error) {
    const idx = fallbackEventLikes.findIndex((l) => Number(l.evento_id) === eventId && Number(l.usuario_id) === userId);
    let liked = false;
    if (idx >= 0) {
      fallbackEventLikes.splice(idx, 1);
      liked = false;
    } else {
      fallbackEventLikes.push({ evento_id: eventId, usuario_id: userId });
      liked = true;
    }
    syncStore();
    const count = fallbackEventLikes.filter((l) => Number(l.evento_id) === eventId).length;
    return res.json({ liked, count });
  }
};
