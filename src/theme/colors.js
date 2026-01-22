export const COLORS = {
  primary: '#88AB8E',
  secondary: '#AFC8AD',
  background: '#EEE7DA',
  surface: '#F2F1EB',
  onPrimary: '#FFFFFF',
  onSurface: '#2D3436',
  onBackground: '#2D3436',
  income: '#88AB8E',
  expense: '#D97676',
  textPrimary: '#2D3436',
  textSecondary: '#636E72',
  textTertiary: '#B2BEC3',
  border: '#D1D5DB',
  divider: '#E5E7EB',
  error: '#E57373',
  warning: '#FFB74D',
  success: '#81C784',
};

export const categoryColors = {
  'Food & Dining': '#D97676',
  'Transportation': '#5D9CEC',
  'Utilities': '#FCC778',
  'Reimbursement': '#88AB8E',
  'Salary': '#88AB8E',
  'Shopping': '#AC92EC',
  'Entertainment': '#4FC1E9',
  'Healthcare': '#EC87C0',
  'Education': '#FC6E51',
  'Personal Care': '#48CFAD',
  'Gifts & Donations': '#FFCE54',
  'Investment': '#AC92EC',
  'Other Income': '#88AB8E',
  'Other Expense': '#D97676',
};

export const chartColors = [
  '#D97676', '#5D9CEC', '#FCC778', '#88AB8E', 
  '#AC92EC', '#4FC1E9', '#EC87C0', '#FC6E51',
  '#48CFAD', '#FFCE54', '#A0D468', '#FF6B6B'
];

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCurrencyCompact = (amount) => {
  if (amount >= 1000000000) {
    return 'Rp ' + (amount / 1000000000).toFixed(1) + 'M';
  } else if (amount >= 1000000) {
    return 'Rp ' + (amount / 1000000).toFixed(1) + 'JT';
  } else if (amount >= 1000) {
    return 'Rp ' + (amount / 1000).toFixed(0) + 'Rb';
  }
  return 'Rp ' + amount.toLocaleString('id-ID');
};
