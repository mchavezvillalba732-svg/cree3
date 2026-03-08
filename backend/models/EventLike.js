const pool = require("../config/db");

const EventLike = {
  async countByEvent(eventId) {
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM event_likes WHERE evento_id = ?", [eventId]);
    return rows[0]?.total || 0;
  },

  async isLikedByUser(eventId, userId) {
    const [rows] = await pool.query("SELECT id FROM event_likes WHERE evento_id = ? AND usuario_id = ?", [eventId, userId]);
    return Boolean(rows[0]);
  },

  async toggle(eventId, userId) {
    const [rows] = await pool.query("SELECT id FROM event_likes WHERE evento_id = ? AND usuario_id = ?", [eventId, userId]);
    if (rows[0]) {
      await pool.query("DELETE FROM event_likes WHERE id = ?", [rows[0].id]);
      return { liked: false };
    }
    await pool.query("INSERT INTO event_likes (evento_id, usuario_id) VALUES (?, ?)", [eventId, userId]);
    return { liked: true };
  }
};

module.exports = EventLike;
