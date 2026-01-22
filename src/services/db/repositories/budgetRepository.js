export const budgetRepository = {
  async getAll(db) {
    const result = await db.getAllAsync(`
      SELECT b.*, c.name as category_name, c.icon as category_icon
      FROM budgets b
      LEFT JOIN categories c ON b.category_id = c.id
    `);
    return result;
  },

  async getByCategory(db, categoryId) {
    const result = await db.getFirstAsync(`
      SELECT * FROM budgets WHERE category_id = ?
    `, [categoryId]);
    return result;
  },

  async getOverallBudget(db, month, year) {
    const result = await db.getFirstAsync(`
      SELECT * FROM overall_budgets WHERE month = ? AND year = ?
    `, [month, year]);
    return result;
  },

  async getCategorySpending(db, categoryId, month, year) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    
    const result = await db.getFirstAsync(`
      SELECT COALESCE(SUM(t.amount), 0) as total
      FROM transactions t
      WHERE t.category_id = ? AND t.date >= ? AND t.date < ?
    `, [categoryId, startDate, endDate]);
    return result;
  },

  async getOverallSpending(db, month, year) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    
    const result = await db.getFirstAsync(`
      SELECT COALESCE(SUM(t.amount), 0) as total
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE c.type = 'expense' AND t.date >= ? AND t.date < ?
    `, [startDate, endDate]);
    return result;
  },

  async create(db, budget) {
    const result = await db.runAsync(
      `INSERT INTO budgets (category_id, limit_amount, period) VALUES (?, ?, ?)`,
      [budget.category_id, budget.limit_amount, budget.period || 'monthly']
    );
    return result;
  },

  async setOverallBudget(db, monthlyLimit, month, year) {
    const existing = await db.getFirstAsync(
      `SELECT id FROM overall_budgets WHERE month = ? AND year = ?`,
      [month, year]
    );

    if (existing) {
      await db.runAsync(
        `UPDATE overall_budgets SET monthly_limit = ? WHERE month = ? AND year = ?`,
        [monthlyLimit, month, year]
      );
    } else {
      await db.runAsync(
        `INSERT INTO overall_budgets (monthly_limit, month, year) VALUES (?, ?, ?)`,
        [monthlyLimit, month, year]
      );
    }
  },

  async update(db, id, updates) {
    const result = await db.runAsync(
      `UPDATE budgets SET limit_amount = ? WHERE id = ?`,
      [updates.limit_amount, id]
    );
    return result;
  },

  async delete(db, id) {
    const result = await db.runAsync(
      `DELETE FROM budgets WHERE id = ?`,
      [id]
    );
    return result;
  },
};
