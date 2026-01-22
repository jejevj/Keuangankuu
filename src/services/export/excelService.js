import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { formatDate } from '../../utils/dateHelpers';

const generateCSVContent = (transactions, categories, options = {}) => {
  const { includeSummary = true } = options;

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  let csv = '';

  if (includeSummary) {
    csv += 'RINGKASAN KEUANGAN\n';
    csv += `Tanggal Laporan,${formatDate(new Date(), 'long')}\n`;
    csv += `Total Transaksi,${transactions.length}\n`;
    csv += `Total Pemasukan,${totalIncome}\n`;
    csv += `Total Pengeluaran,${totalExpense}\n`;
    csv += `Saldo,${totalIncome - totalExpense}\n\n`;
  }

  csv += 'DAFTAR TRANSAKSI\n';
  csv += 'No,Tanggal,Kategori,Deskripsi,Jenis,Jumlah\n';

  transactions.forEach((t, index) => {
    const category = categories.find((c) => c.id === t.categoryId);
    const row = [
      index + 1,
      formatDate(new Date(t.date), 'short'),
      `"${category?.name || 'Lainnya'}"`,
      `"${t.description || '-'}"`,
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      t.amount,
    ];
    csv += row.join(',') + '\n';
  });

  return csv;
};

export const generateExcel = async (transactions, categories, options = {}) => {
  const filename = `laporan-keuangan-${formatDate(new Date(), 'short').replace(/\//g, '-')}.csv`;

  const csvContent = generateCSVContent(transactions, categories, options);
  const uri = FileSystem.documentDirectory + filename;

  await FileSystem.writeAsStringAsync(uri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  return uri;
};

export const shareExcel = async (uri, filename) => {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Fitur share tidak tersedia di perangkat ini');
  }

  await Sharing.shareAsync(uri, {
    UTI: 'public.comma-separated-values-text',
    mimeType: 'text/csv',
  });
};

export const downloadExcel = async (uri, filename) => {
  const destinationUri = FileSystem.documentDirectory + filename;
  await FileSystem.copyAsync({ from: uri, to: destinationUri });
  return destinationUri;
};

export const generateMonthlyReport = (transactions, categories, year, month) => {
  const filteredTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });

  const incomeByCategory = {};
  const expenseByCategory = {};

  filteredTransactions.forEach((t) => {
    const category = categories.find((c) => c.id === t.categoryId);
    const categoryName = category?.name || 'Lainnya';

    if (t.type === 'income') {
      incomeByCategory[categoryName] = (incomeByCategory[categoryName] || 0) + t.amount;
    } else {
      expenseByCategory[categoryName] = (expenseByCategory[categoryName] || 0) + t.amount;
    }
  });

  const totalIncome = Object.values(incomeByCategory).reduce((sum, val) => sum + val, 0);
  const totalExpense = Object.values(expenseByCategory).reduce((sum, val) => sum + val, 0);

  return {
    month: `${year}-${String(month + 1).padStart(2, '0')}`,
    transactions: filteredTransactions,
    incomeByCategory,
    expenseByCategory,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactionCount: filteredTransactions.length,
  };
};
