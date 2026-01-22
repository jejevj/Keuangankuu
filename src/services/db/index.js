import * as SQLite from 'expo-sqlite';
import { createTables } from './schema';

let db = null;
let initPromise = null;

export const getDatabase = async () => {
  if (db) return db;

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      db = await SQLite.openDatabaseAsync('expense_tracker.db');
      await createTables(db);
      return db;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  })();

  return initPromise;
};

export const closeDatabase = async () => {
  if (db) {
    await db.closeAsync();
    db = null;
    initPromise = null;
  }
};

export const resetDatabase = async () => {
  if (db) {
    await db.closeAsync();
  }
  db = null;
  initPromise = null;
  return getDatabase();
};
