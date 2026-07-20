import dayjs from 'dayjs';

const current = dayjs();
const tx = (days, title, amount, type, category, note = '') => ({
  _id: crypto.randomUUID(), title, amount, type, category, note, date: current.subtract(days, 'day').toISOString(), createdAt: current.subtract(days, 'day').toISOString(),
});

export const demoTransactions = [
  tx(1, 'Monthly salary', 92000, 'Income', 'Salary'),
  tx(2, 'Apartment rent', 22000, 'Expense', 'Rent'),
  tx(3, 'Grocery shopping', 3850, 'Expense', 'Food'),
  tx(5, 'Freelance design', 18500, 'Income', 'Freelancing'),
  tx(7, 'Electricity bill', 2140, 'Expense', 'Bills'),
  tx(9, 'Weekend getaway', 7400, 'Expense', 'Travel'),
  tx(12, 'Mutual fund SIP', 10000, 'Expense', 'Investment'),
  tx(16, 'Dinner with friends', 2650, 'Expense', 'Entertainment'),
  tx(22, 'Online course', 3499, 'Expense', 'Education'),
  tx(35, 'Monthly salary', 90000, 'Income', 'Salary'),
  tx(38, 'Apartment rent', 22000, 'Expense', 'Rent'),
  tx(43, 'Medical checkup', 4200, 'Expense', 'Medical'),
  tx(66, 'Monthly salary', 90000, 'Income', 'Salary'),
  tx(69, 'Apartment rent', 22000, 'Expense', 'Rent'),
  tx(73, 'New headphones', 6900, 'Expense', 'Shopping'),
  tx(96, 'Monthly salary', 88000, 'Income', 'Salary'),
  tx(101, 'Apartment rent', 21000, 'Expense', 'Rent'),
];

