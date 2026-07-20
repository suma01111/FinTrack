export const TRANSACTION_TYPES = Object.freeze({
  INCOME: 'Income',
  EXPENSE: 'Expense',
});

export const EXPENSE_CATEGORIES = Object.freeze([
  'Food',
  'Shopping',
  'Bills',
  'Rent',
  'Entertainment',
  'Medical',
  'Education',
  'Travel',
  'Investment',
  'Others',
]);

export const INCOME_CATEGORIES = Object.freeze([
  'Salary',
  'Freelancing',
  'Business',
  'Gift',
  'Interest',
  'Others',
]);

export const ALL_CATEGORIES = Object.freeze([
  ...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]),
]);

