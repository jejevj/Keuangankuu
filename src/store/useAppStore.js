import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDatabase } from '../services/db';
import { createTables } from '../services/db/schema';
import { transactionRepository } from '../services/db/repositories/transactionRepository';
import { categoryRepository } from '../services/db/repositories/categoryRepository';
import { budgetRepository } from '../services/db/repositories/budgetRepository';
import { lightTheme, darkTheme } from '../theme/themes';

const StoreContext = createContext(null);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export const useTheme = () => {
  const { theme, themeMode } = useStore();
  return theme;
};

export const StoreProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('light');
  const [theme, setTheme] = useState(lightTheme);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('themeMode');
        if (savedTheme) {
          setThemeMode(savedTheme);
          setTheme(savedTheme === 'dark' ? darkTheme : lightTheme);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      }
    };
    loadTheme();
  }, []);

  useEffect(() => {
    const saveTheme = async () => {
      try {
        await AsyncStorage.setItem('themeMode', themeMode);
      } catch (error) {
        console.error('Failed to save theme:', error);
      }
    };
    saveTheme();
  }, [themeMode]);

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const newMode = prev === 'light' ? 'dark' : 'light';
      setTheme(newMode === 'dark' ? darkTheme : lightTheme);
      return newMode;
    });
  }, []);

  const setThemeModeFunc = useCallback((mode) => {
    setThemeMode(mode);
    setTheme(mode === 'dark' ? darkTheme : lightTheme);
  }, []);

  const [state, setState] = useState({
    transactions: [],
    categories: [],
    budgets: [],
    overallBudget: null,
    selectedDateRange: 'month',
    isLoading: false,
    error: null,
  });

  const getTotalIncome = useCallback(() => {
    return state.transactions
      .filter(t => t.category_type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [state.transactions]);

  const getTotalExpense = useCallback(() => {
    return state.transactions
      .filter(t => t.category_type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [state.transactions]);

  const getBalance = useCallback(() => {
    return getTotalIncome() - getTotalExpense();
  }, [getTotalIncome, getTotalExpense]);

  const initializeDatabase = async () => {
    setState(s => ({ ...s, isLoading: true, error: null }));
    try {
      const db = await getDatabase();
      await createTables(db);
      await loadData();
    } catch (error) {
      console.error('Failed to initialize database:', error);
      setState(s => ({ ...s, error: error.message, isLoading: false }));
    }
  };

  const loadData = async () => {
    setState(s => ({ ...s, isLoading: true, error: null }));
    try {
      const db = await getDatabase();
      const [transactions, categories, budgets] = await Promise.all([
        transactionRepository.getAll(db),
        categoryRepository.getAll(db),
        budgetRepository.getAll(db),
      ]);

      const now = new Date();
      const overallBudget = await budgetRepository.getOverallBudget(
        db,
        now.getMonth() + 1,
        now.getFullYear()
      );

      setState(s => ({
        ...s,
        transactions,
        categories,
        budgets,
        overallBudget,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Failed to load data:', error);
      setState(s => ({ ...s, error: error.message, isLoading: false }));
    }
  };

  const fetchTransactions = async () => {
    try {
      const db = await getDatabase();
      const transactions = await transactionRepository.getAll(db);
      setState(s => ({ ...s, transactions }));
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const db = await getDatabase();
      const categories = await categoryRepository.getAll(db);
      setState(s => ({ ...s, categories }));
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchBudgets = async () => {
    try {
      const db = await getDatabase();
      const budgets = await budgetRepository.getAll(db);
      setState(s => ({ ...s, budgets }));
    } catch (error) {
      console.error('Failed to fetch budgets:', error);
    }
  };

  const refreshTransactions = async () => {
    try {
      const db = await getDatabase();
      const transactions = await transactionRepository.getAll(db);
      setState(s => ({ ...s, transactions }));
    } catch (error) {
      console.error('Failed to refresh transactions:', error);
    }
  };

  const addTransaction = async (transaction) => {
    try {
      const db = await getDatabase();
      await transactionRepository.create(db, transaction);
      await refreshTransactions();
      return { success: true };
    } catch (error) {
      console.error('Failed to add transaction:', error);
      return { success: false, error: error.message };
    }
  };

  const updateTransaction = async (updates) => {
    try {
      const db = await getDatabase();
      await transactionRepository.update(db, updates.id, updates);
      await refreshTransactions();
      return { success: true };
    } catch (error) {
      console.error('Failed to update transaction:', error);
      return { success: false, error: error.message };
    }
  };

  const deleteTransaction = async (id) => {
    try {
      const db = await getDatabase();
      await transactionRepository.delete(db, id);
      await refreshTransactions();
      return { success: true };
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      return { success: false, error: error.message };
    }
  };

  const addBudget = async (budget) => {
    try {
      const db = await getDatabase();
      await budgetRepository.create(db, budget);
      await loadData();
      return { success: true };
    } catch (error) {
      console.error('Failed to add budget:', error);
      return { success: false, error: error.message };
    }
  };

  const deleteBudget = async (id) => {
    try {
      const db = await getDatabase();
      await budgetRepository.delete(db, id);
      await loadData();
      return { success: true };
    } catch (error) {
      console.error('Failed to delete budget:', error);
      return { success: false, error: error.message };
    }
  };

  const setOverallBudget = async (monthlyLimit) => {
    try {
      const db = await getDatabase();
      const now = new Date();
      await budgetRepository.setOverallBudget(
        db,
        monthlyLimit,
        now.getMonth() + 1,
        now.getFullYear()
      );
      await loadData();
      return { success: true };
    } catch (error) {
      console.error('Failed to set overall budget:', error);
      return { success: false, error: error.message };
    }
  };

  const setDateRange = (range) => {
    setState(s => ({ ...s, selectedDateRange: range }));
  };

  const clearError = () => {
    setState(s => ({ ...s, error: null }));
  };

  const updateCategory = async (id, updates) => {
    try {
      const db = await getDatabase();
      await categoryRepository.update(db, id, updates);
      await fetchCategories();
      return { success: true };
    } catch (error) {
      console.error('Failed to update category:', error);
      return { success: false, error: error.message };
    }
  };

  const deleteCategory = async (id) => {
    try {
      const db = await getDatabase();
      await categoryRepository.delete(db, id);
      await fetchCategories();
      return { success: true };
    } catch (error) {
      console.error('Failed to delete category:', error);
      return { success: false, error: error.message };
    }
  };

  const addCategory = async (category) => {
    try {
      const db = await getDatabase();
      await categoryRepository.create(db, category);
      await fetchCategories();
      return { success: true };
    } catch (error) {
      console.error('Failed to add category:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    ...state,
    theme,
    themeMode,
    toggleTheme,
    setThemeMode: setThemeModeFunc,
    getTotalIncome,
    getTotalExpense,
    getBalance,
    initializeDatabase,
    loadData,
    fetchTransactions,
    fetchCategories,
    fetchBudgets,
    refreshTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addBudget,
    deleteBudget,
    setOverallBudget,
    setDateRange,
    clearError,
    updateCategory,
    deleteCategory,
    addCategory,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContext;
