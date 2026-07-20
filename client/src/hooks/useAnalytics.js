import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext.jsx';

export default function useAnalytics() {
  const { transactions, budgets } = useFinance();
  return useMemo(() => {
    const income = transactions.filter((t) => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter((t) => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    const categoryMap = transactions.filter((t) => t.type === 'Expense').reduce((map, t) => ({ ...map, [t.category]: (map[t.category] || 0) + t.amount }), {});
    const monthMap = transactions.reduce((map, t) => {
      const month = dayjs(t.date).format('YYYY-MM'); const row = map[month] || { month, income: 0, expense: 0, savings: 0 };
      row[t.type.toLowerCase()] += t.amount; row.savings = row.income - row.expense; return { ...map, [month]: row };
    }, {});
    const month = dayjs().format('YYYY-MM');
    const currentSpent = monthMap[month]?.expense || 0; const limit = budgets[month] || 0;
    const highest = (type) => transactions.filter((t) => t.type === type).sort((a, b) => b.amount - a.amount)[0] || null;
    const counts = transactions.reduce((map, t) => ({ ...map, [t.category]: (map[t.category] || 0) + 1 }), {});
    return {
      summary: { income, expense, balance: income - expense, savings: income - expense },
      categories: Object.entries(categoryMap).map(([category, value]) => ({ category, value })).sort((a, b) => b.value - a.value),
      monthly: Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-12),
      recentTransactions: [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
      budget: { limit, spent: currentSpent, remaining: limit - currentSpent, exceeded: Boolean(limit && currentSpent > limit) },
      statistics: { highestIncome: highest('Income'), highestExpense: highest('Expense'), averageIncome: income / Math.max(1, new Set(transactions.filter(t => t.type === 'Income').map(t => dayjs(t.date).format('YYYY-MM'))).size), averageExpense: expense / Math.max(1, new Set(transactions.filter(t => t.type === 'Expense').map(t => dayjs(t.date).format('YYYY-MM'))).size), mostUsedCategory: Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—' },
    };
  }, [transactions, budgets]);
}
