const pool = require("../config/db");

const Teacher = {
  async findAll() {
    const [rows] = await pool.query("SELECT * FROM profesores ORDER BY id DESC");
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM profesores WHERE id = ?", [id]);
    return rows[0];
  },

  async create(data) {
    const { nombre, materia, biografia, especialidad, imagen_url } = data;
    const [result] = await pool.query(
      "INSERT INTO profesores (nombre, materia, biografia, especialidad, imagen_url) VALUES (?, ?, ?, ?, ?)",
      [nombre, materia, biografia, especialidad || null, imagen_url || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { nombre, materia, biografia, especialidad, imagen_url } = data;
    await pool.query(
      "UPDATE profesores SET nombre = ?, materia = ?, biografia = ?, especialidad = ?, imagen_url = ? WHERE id = ?",
      [nombre, materia, biografia, especialidad || null, imagen_url || null, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM profesores WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Teacher;
