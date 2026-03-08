const pool = require("../config/db");

const Event = {
  async findAll() {
    const [rows] = await pool.query("SELECT * FROM eventos ORDER BY fecha_evento ASC");
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM eventos WHERE id = ?", [id]);
    return rows[0];
  },

  async create(data) {
    const { titulo, descripcion, fecha_evento, lugar, imagen_url } = data;
    const [result] = await pool.query(
      "INSERT INTO eventos (titulo, descripcion, fecha_evento, lugar, imagen_url) VALUES (?, ?, ?, ?, ?)",
      [titulo, descripcion, fecha_evento, lugar || null, imagen_url || null]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { titulo, descripcion, fecha_evento, lugar, imagen_url } = data;
    await pool.query(
      "UPDATE eventos SET titulo = ?, descripcion = ?, fecha_evento = ?, lugar = ?, imagen_url = ? WHERE id = ?",
      [titulo, descripcion, fecha_evento, lugar || null, imagen_url || null, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM eventos WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Event;
