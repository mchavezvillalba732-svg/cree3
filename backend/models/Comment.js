const pool = require("../config/db");

const Comment = {
  async findByPost(postId) {
    const [rows] = await pool.query(
      `SELECT c.*, u.username
       FROM comentarios c
       LEFT JOIN usuarios u ON c.usuario_id = u.id
       WHERE c.post_id = ?
       ORDER BY c.created_at DESC`,
      [postId]
    );
    return rows;
  },

  async create({ contenido, usuario_id, post_id }) {
    const [result] = await pool.query(
      "INSERT INTO comentarios (contenido, usuario_id, post_id) VALUES (?, ?, ?)",
      [contenido, usuario_id, post_id]
    );
    const [rows] = await pool.query("SELECT * FROM comentarios WHERE id = ?", [result.insertId]);
    return rows[0];
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM comentarios WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Comment;
