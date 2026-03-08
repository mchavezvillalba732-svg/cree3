const pool = require("../config/db");

const PostLike = {
  async countByPost(postId) {
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM post_likes WHERE post_id = ?", [postId]);
    return rows[0]?.total || 0;
  },

  async isLikedByUser(postId, userId) {
    const [rows] = await pool.query("SELECT id FROM post_likes WHERE post_id = ? AND usuario_id = ?", [postId, userId]);
    return Boolean(rows[0]);
  },

  async toggle(postId, userId) {
    const [rows] = await pool.query("SELECT id FROM post_likes WHERE post_id = ? AND usuario_id = ?", [postId, userId]);
    if (rows[0]) {
      await pool.query("DELETE FROM post_likes WHERE id = ?", [rows[0].id]);
      return { liked: false };
    }
    await pool.query("INSERT INTO post_likes (post_id, usuario_id) VALUES (?, ?)", [postId, userId]);
    return { liked: true };
  }
};

module.exports = PostLike;
