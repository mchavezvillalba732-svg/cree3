const pool = require("../config/db");

const Category = {
  async findAll() {
    const [rows] = await pool.query("SELECT * FROM categorias ORDER BY nombre ASC");
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM categorias WHERE id = ?", [id]);
    return rows[0];
  },

  async create({ nombre, descripcion }) {
    const [result] = await pool.query(
      "INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)",
      [nombre, descripcion || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, { nombre, descripcion }) {
    await pool.query(
      "UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?",
      [nombre, descripcion || null, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM categorias WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Category;
