const pool = require("../config/db");

const EventComment = {
  async findByEvent(eventId) {
    const [rows] = await pool.query(
      `SELECT c.*, u.username
       FROM comentarios_evento c
       LEFT JOIN usuarios u ON c.usuario_id = u.id
       WHERE c.evento_id = ?
       ORDER BY c.created_at DESC`,
      [eventId]
    );
    return rows;
  },

  async create({ contenido, usuario_id, evento_id }) {
    const [result] = await pool.query(
      "INSERT INTO comentarios_evento (contenido, usuario_id, evento_id) VALUES (?, ?, ?)",
      [contenido, usuario_id, evento_id]
    );
    const [rows] = await pool.query("SELECT * FROM comentarios_evento WHERE id = ?", [result.insertId]);
    return rows[0];
  }
};

module.exports = EventComment;
