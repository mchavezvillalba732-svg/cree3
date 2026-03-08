const pool = require("../config/db");

const Section = {
  async findAllPublic() {
    const [rows] = await pool.query(
      "SELECT * FROM secciones_admin WHERE publicado = 1 ORDER BY created_at DESC"
    );
    return rows;
  },

  async findAll() {
    const [rows] = await pool.query(
      "SELECT * FROM secciones_admin ORDER BY created_at DESC"
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM secciones_admin WHERE id = ?", [id]);
    return rows[0];
  },

  async create(data) {
    const { titulo, categoria, contenido, publicado, created_by } = data;
    const [result] = await pool.query(
      "INSERT INTO secciones_admin (titulo, categoria, contenido, publicado, created_by) VALUES (?, ?, ?, ?, ?)",
      [titulo, categoria || null, contenido, publicado ? 1 : 0, created_by || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { titulo, categoria, contenido, publicado } = data;
    await pool.query(
      "UPDATE secciones_admin SET titulo = ?, categoria = ?, contenido = ?, publicado = ? WHERE id = ?",
      [titulo, categoria || null, contenido, publicado ? 1 : 0, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM secciones_admin WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Section;
