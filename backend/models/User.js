const pool = require("../config/db");

const User = {
  async findAll() {
    const [rows] = await pool.query("SELECT id, username, email, role, created_at FROM usuarios ORDER BY id DESC");
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT id, username, email, role, created_at FROM usuarios WHERE id = ?", [id]);
    return rows[0];
  },

  async findByUsername(username) {
    const [rows] = await pool.query("SELECT * FROM usuarios WHERE username = ?", [username]);
    return rows[0];
  },

  async create({ username, email, password, role }) {
    const [result] = await pool.query(
      "INSERT INTO usuarios (username, email, password, role) VALUES (?, ?, ?, ?)",
      [username, email, password, role || "usuario"]
    );
    return this.findById(result.insertId);
  },

  async update(id, { username, email, role }) {
    await pool.query(
      "UPDATE usuarios SET username = ?, email = ?, role = ? WHERE id = ?",
      [username, email, role || "usuario", id]
    );
    return this.findById(id);
  },

  async updatePassword(id, password) {
    await pool.query("UPDATE usuarios SET password = ? WHERE id = ?", [password, id]);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }
};

module.exports = User;
