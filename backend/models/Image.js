const pool = require("../config/db");
const { fallbackImages, syncStore } = require("../config/fallbackData");

const Image = {
  async findAll() {
    try {
      const [rows] = await pool.query("SELECT * FROM imagenes ORDER BY created_at DESC");
      return rows;
    } catch (_error) {
      return [...fallbackImages].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    }
  },

  async findById(id) {
    try {
      const [rows] = await pool.query("SELECT * FROM imagenes WHERE id = ?", [id]);
      return rows[0];
    } catch (_error) {
      return fallbackImages.find((img) => img.id === Number(id));
    }
  },

  async create({ titulo, url, uploaded_by }) {
    try {
      const [result] = await pool.query(
        "INSERT INTO imagenes (titulo, url, uploaded_by) VALUES (?, ?, ?)",
        [titulo || null, url, uploaded_by || null]
      );
      return this.findById(result.insertId);
    } catch (_error) {
      const id = fallbackImages.length ? Math.max(...fallbackImages.map((img) => img.id)) + 1 : 1;
      const item = {
        id,
        titulo: titulo || null,
        url,
        uploaded_by: uploaded_by || null,
        created_at: new Date().toISOString()
      };
      fallbackImages.push(item);
      syncStore();
      return item;
    }
  },

  async delete(id) {
    try {
      const [result] = await pool.query("DELETE FROM imagenes WHERE id = ?", [id]);
      return result.affectedRows > 0;
    } catch (_error) {
      const idx = fallbackImages.findIndex((img) => img.id === Number(id));
      if (idx < 0) return false;
      fallbackImages.splice(idx, 1);
      syncStore();
      return true;
    }
  }
};

module.exports = Image;
