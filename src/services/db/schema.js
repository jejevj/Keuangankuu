export const createTables = async (db) => {
  await db.execAsync(`
    PRAGMA journal_mode = 'wal';

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      type TEXT CHECK(type IN ('income', 'expense')) NOT NULL,
      color_code TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      note TEXT,
      date TEXT NOT NULL,
      attachment_uri TEXT
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES categories(id),
      limit_amount REAL NOT NULL,
      period TEXT DEFAULT 'monthly'
    );

    CREATE TABLE IF NOT EXISTS overall_budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      monthly_limit REAL NOT NULL,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL
    );
  `);

  const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM categories');
  
    if (result.count === 0) {
    await db.runAsync(`
      INSERT INTO categories (name, icon, type, color_code) VALUES
      ('Makanan & Minuman', '🍔', 'expense', '#D97676'),
      ('Transportasi', '🚗', 'expense', '#5D9CEC'),
      ('Utilitas', '💡', 'expense', '#FCC778'),
      ('Gaji', '💵', 'income', '#88AB8E'),
      ('Pengembalian Dana', '💰', 'income', '#88AB8E'),
      ('Belanja', '🛒', 'expense', '#AC92EC'),
      ('Hiburan', '🎬', 'expense', '#4FC1E9'),
      ('Kesehatan', '🏥', 'expense', '#EC87C0'),
      ('Pendidikan', '📚', 'expense', '#FC6E51'),
      ('Perawatan Pribadi', '💆', 'expense', '#48CFAD'),
      ('Hadiah & Donasi', '🎁', 'expense', '#FFCE54'),
      ('Investasi', '📈', 'expense', '#AC92EC'),
      ('Pendapatan Lainnya', '💵', 'income', '#88AB8E'),
      ('Reimbursement', '💳', 'expense', '#5D9CEC'),
      ('Pengeluaran Lainnya', '📝', 'expense', '#D97676')
    `);
  }
};

export const dropTables = async (db) => {
  await db.execAsync(`
    DROP TABLE IF EXISTS transactions;
    DROP TABLE IF EXISTS budgets;
    DROP TABLE IF EXISTS overall_budgets;
    DROP TABLE IF EXISTS categories;
  `);
};
