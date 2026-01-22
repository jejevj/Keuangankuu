export const categoryRepository = {
  async getAll(db) {
    const result = await db.getAllAsync(`
      SELECT * FROM categories ORDER BY type, name
    `);
    return result;
  },

  async getById(db, id) {
    const result = await db.getFirstAsync(`
      SELECT * FROM categories WHERE id = ?
    `, [id]);
    return result;
  },

  async getByType(db, type) {
    const result = await db.getAllAsync(`
      SELECT * FROM categories WHERE type = ? ORDER BY name
    `, [type]);
    return result;
  },

  async create(db, category) {
    const result = await db.runAsync(
      `INSERT INTO categories (name, icon, type, color_code) VALUES (?, ?, ?, ?)`,
      [category.name, category.icon, category.type, category.color_code]
    );
    return result;
  },

  async update(db, id, updates) {
    const result = await db.runAsync(
      `UPDATE categories SET name = ?, icon = ?, color_code = ? WHERE id = ?`,
      [updates.name, updates.icon, updates.color_code, id]
    );
    return result;
  },

  async delete(db, id) {
    const result = await db.runAsync(
      `DELETE FROM categories WHERE id = ?`,
      [id]
    );
    return result;
  },
};
