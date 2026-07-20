import dayjs from 'dayjs';
import { jsPDF } from 'jspdf';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

const money = (value) => `INR ${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const downloadMonthlyReport = async (request, response) => {
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(request.query.month ?? '')
    ? request.query.month
    : dayjs().format('YYYY-MM');
  const start = dayjs(`${month}-01`).startOf('month').toDate();
  const end = dayjs(start).endOf('month').toDate();
  const [transactions, budget] = await Promise.all([
    Transaction.find({ userId: request.user.id, date: { $gte: start, $lte: end } }).sort({ date: -1 }).lean(),
    Budget.findOne({ userId: request.user.id, month }).lean(),
  ]);
  const income = transactions.filter(({ type }) => type === 'Income').reduce((sum, item) => sum + item.amount, 0);
  const expense = transactions.filter(({ type }) => type === 'Expense').reduce((sum, item) => sum + item.amount, 0);

  const document = new jsPDF();
  document.setFillColor(15, 23, 42);
  document.rect(0, 0, 210, 48, 'F');
  document.setTextColor(255, 255, 255);
  document.setFontSize(22);
  document.text('FinTrack Monthly Report', 16, 22);
  document.setFontSize(11);
  document.text(`${dayjs(start).format('MMMM YYYY')}  |  ${request.user.name}`, 16, 33);
  document.setTextColor(15, 23, 42);
  document.setFontSize(12);
  document.text(`Income: ${money(income)}`, 16, 62);
  document.text(`Expense: ${money(expense)}`, 16, 72);
  document.text(`Savings: ${money(income - expense)}`, 16, 82);
  document.text(`Budget: ${budget ? money(budget.limit) : 'Not set'}`, 110, 62);
  document.text(`Budget remaining: ${budget ? money(budget.limit - expense) : 'N/A'}`, 110, 72);
  document.setFontSize(15);
  document.text('Transactions', 16, 102);
  document.setFontSize(9);
  let y = 112;
  transactions.forEach((item) => {
    if (y > 278) { document.addPage(); y = 20; }
    document.text(dayjs(item.date).format('DD MMM'), 16, y);
    document.text(item.title.slice(0, 42), 39, y);
    document.text(item.category, 112, y);
    document.text(`${item.type === 'Income' ? '+' : '-'}${money(item.amount)}`, 158, y);
    y += 8;
  });
  if (!transactions.length) document.text('No transactions recorded for this month.', 16, 114);
  const bytes = Buffer.from(document.output('arraybuffer'));
  response.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="fintrack-${month}.pdf"`, 'Content-Length': bytes.length });
  response.send(bytes);
};

export const exportTransactionsCsv = async (request, response) => {
  const items = await Transaction.find({ userId: request.user.id }).sort({ date: -1 }).lean();
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'], ...items.map((item) => [
    dayjs(item.date).format('YYYY-MM-DD'), item.title, item.type, item.category, item.amount, item.note,
  ])];
  response.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="fintrack-transactions.csv"' });
  response.send(rows.map((row) => row.map(escape).join(',')).join('\n'));
};

