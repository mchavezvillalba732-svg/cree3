const pool = require("../config/db");

const Post = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT p.*, u.username AS author_name, c.nombre AS category_name
       FROM posts p
       LEFT JOIN usuarios u ON p.autor_id = u.id
       LEFT JOIN categorias c ON p.categoria_id = c.id
       ORDER BY p.created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM posts WHERE id = ?", [id]);
    return rows[0];
  },

  async create(data) {
    const { titulo, contenido, resumen, imagen_url, autor_id, categoria_id } = data;
    const [result] = await pool.query(
      `INSERT INTO posts (titulo, contenido, resumen, imagen_url, autor_id, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [titulo, contenido, resumen || null, imagen_url || null, autor_id, categoria_id]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { titulo, contenido, resumen, imagen_url, categoria_id } = data;
    await pool.query(
      `UPDATE posts
       SET titulo = ?, contenido = ?, resumen = ?, imagen_url = ?, categoria_id = ?
       WHERE id = ?`,
      [titulo, contenido, resumen || null, imagen_url || null, categoria_id, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM posts WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Post;
