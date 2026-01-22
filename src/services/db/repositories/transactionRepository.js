export const transactionRepository = {
  async getAll(db) {
    const result = await db.getAllAsync(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, 
             c.type as category_type, c.color_code as category_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      ORDER BY t.date DESC, t.id DESC
    `);
    return result;
  },

  async getById(db, id) {
    const result = await db.getFirstAsync(`
      SELECT t.*, c.name as category_name, c.icon as category_icon,
             c.type as category_type, c.color_code as category_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `, [id]);
    return result;
  },

  async getByDateRange(db, startDate, endDate) {
    const result = await db.getAllAsync(`
      SELECT t.*, c.name as category_name, c.icon as category_icon,
             c.type as category_type, c.color_code as category_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.date >= ? AND t.date <= ?
      ORDER BY t.date DESC, t.id DESC
    `, [startDate, endDate]);
    return result;
  },

  async getByCategory(db, categoryId) {
    const result = await db.getAllAsync(`
      SELECT t.*, c.name as category_name, c.icon as category_icon,
             c.type as category_type, c.color_code as category_color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.category_id = ?
      ORDER BY t.date DESC
    `, [categoryId]);
    return result;
  },

  async getLatest(db) {
    const result = await db.getFirstAsync(`
      SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT 1
    `);
    return result;
  },

  async getSummaryByCategory(db, startDate, endDate) {
    const result = await db.getAllAsync(`
      SELECT c.id, c.name, c.icon, c.color_code, c.type,
             COALESCE(SUM(t.amount), 0) as total
      FROM categories c
      LEFT JOIN transactions t ON c.id = t.category_id 
        AND t.date >= ? AND t.date <= ?
      GROUP BY c.id
      ORDER BY total DESC
    `, [startDate, endDate]);
    return result;
  },

  async getDailyTotals(db, startDate, endDate) {
    const result = await db.getAllAsync(`
      SELECT date, 
             COALESCE(SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END), 0) as income,
             COALESCE(SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END), 0) as expense
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.date >= ? AND t.date <= ?
      GROUP BY date
      ORDER BY date ASC
    `, [startDate, endDate]);
    return result;
  },

  async create(db, transaction) {
    const result = await db.runAsync(
      `INSERT INTO transactions (amount, category_id, note, date, attachment_uri)
       VALUES (?, ?, ?, ?, ?)`,
      [
        transaction.amount,
        transaction.category_id,
        transaction.note || null,
        transaction.date,
        transaction.attachment_uri || null,
      ]
    );
    return result;
  },

  async update(db, id, updates) {
    const fields = [];
    const values = [];
    
    if (updates.amount !== undefined) {
      fields.push('amount = ?');
      values.push(updates.amount);
    }
    if (updates.category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(updates.category_id);
    }
    if (updates.note !== undefined) {
      fields.push('note = ?');
      values.push(updates.note);
    }
    if (updates.date !== undefined) {
      fields.push('date = ?');
      values.push(updates.date);
    }
    if (updates.attachment_uri !== undefined) {
      fields.push('attachment_uri = ?');
      values.push(updates.attachment_uri);
    }
    
    values.push(id);
    
    const result = await db.runAsync(
      `UPDATE transactions SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result;
  },

  async delete(db, id) {
    const result = await db.runAsync(
      `DELETE FROM transactions WHERE id = ?`,
      [id]
    );
    return result;
  },

  async deleteAll(db) {
    await db.runAsync(`DELETE FROM transactions`);
  },
};
