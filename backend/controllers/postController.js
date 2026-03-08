const { validationResult } = require("express-validator");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const PostLike = require("../models/PostLike");
const { fallbackPosts, fallbackComments, fallbackLikes, syncStore } = require("../config/fallbackData");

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
    const posts = await Post.findAll();
    return res.json(posts);
  } catch (_error) {
    return res.json(fallbackPosts);
  }
};

exports.getById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado." });
    return res.json(post);
  } catch (_error) {
    const post = fallbackPosts.find((p) => String(p.id) === String(req.params.id));
    if (!post) return res.status(404).json({ message: "Post no encontrado." });
    return res.json(post);
  }
};

exports.create = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const post = await Post.create({ ...req.body, autor_id: req.user.id });
    return res.status(201).json(post);
  } catch (_error) {
    const item = {
      id: nextId(fallbackPosts),
      titulo: req.body.titulo,
      contenido: req.body.contenido,
      resumen: req.body.resumen || "",
      imagen_url: req.body.imagen_url || "",
      categoria_id: Number(req.body.categoria_id || 1),
      category_name: "Institucional",
      created_at: new Date().toISOString()
    };
    fallbackPosts.unshift(item);
    syncStore();
    return res.status(201).json(item);
  }
};

exports.update = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const exists = await Post.findById(req.params.id);
    if (!exists) return res.status(404).json({ message: "Post no encontrado." });
    const post = await Post.update(req.params.id, req.body);
    return res.json(post);
  } catch (_error) {
    const idx = fallbackPosts.findIndex((p) => String(p.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Post no encontrado." });
    fallbackPosts[idx] = { ...fallbackPosts[idx], ...req.body };
    syncStore();
    return res.json(fallbackPosts[idx]);
  }
};

exports.remove = async (req, res) => {
  try {
    const ok = await Post.delete(req.params.id);
    if (!ok) return res.status(404).json({ message: "Post no encontrado." });
    return res.json({ message: "Post eliminado." });
  } catch (_error) {
    const idx = fallbackPosts.findIndex((p) => String(p.id) === String(req.params.id));
    if (idx < 0) return res.status(404).json({ message: "Post no encontrado." });
    fallbackPosts.splice(idx, 1);
    syncStore();
    return res.json({ message: "Post eliminado." });
  }
};

exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.findByPost(req.params.id);
    return res.json(comments);
  } catch (_error) {
    const comments = fallbackComments
      .filter((c) => String(c.post_id) === String(req.params.id))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return res.json(comments);
  }
};

exports.addComment = async (req, res) => {
  if (!checkValidation(req, res)) return;
  try {
    const row = await Comment.create({
      contenido: req.body.contenido,
      usuario_id: req.user.id,
      post_id: Number(req.params.id)
    });
    return res.status(201).json(row);
  } catch (_error) {
    const row = {
      id: nextId(fallbackComments),
      contenido: req.body.contenido,
      usuario_id: req.user.id,
      username: req.user.username,
      post_id: Number(req.params.id),
      created_at: new Date().toISOString()
    };
    fallbackComments.unshift(row);
    syncStore();
    return res.status(201).json(row);
  }
};

exports.getLikes = async (req, res) => {
  const postId = Number(req.params.id);
  try {
    const count = await PostLike.countByPost(postId);
    let liked = false;
    if (req.user?.id) liked = await PostLike.isLikedByUser(postId, req.user.id);
    return res.json({ count, liked });
  } catch (_error) {
    const likes = fallbackLikes.filter((l) => Number(l.post_id) === postId);
    const liked = req.user?.id ? likes.some((l) => Number(l.usuario_id) === Number(req.user.id)) : false;
    return res.json({ count: likes.length, liked });
  }
};

exports.toggleLike = async (req, res) => {
  const postId = Number(req.params.id);
  const userId = Number(req.user.id);
  try {
    const result = await PostLike.toggle(postId, userId);
    const count = await PostLike.countByPost(postId);
    return res.json({ liked: result.liked, count });
  } catch (_error) {
    const idx = fallbackLikes.findIndex((l) => Number(l.post_id) === postId && Number(l.usuario_id) === userId);
    let liked = false;
    if (idx >= 0) {
      fallbackLikes.splice(idx, 1);
      liked = false;
    } else {
      fallbackLikes.push({ post_id: postId, usuario_id: userId });
      liked = true;
    }
    syncStore();
    const count = fallbackLikes.filter((l) => Number(l.post_id) === postId).length;
    return res.json({ liked, count });
  }
};
