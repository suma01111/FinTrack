import dayjs from 'dayjs';
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';
import { demoTransactions } from '../utils/demoData.js';

const FinanceContext = createContext(null);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
const demoMode = import.meta.env.VITE_DEMO_MODE !== 'false';

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(() => load('fintrack_transactions', demoTransactions));
  const [budgets, setBudgets] = useState(() => load('fintrack_budgets', { [dayjs().format('YYYY-MM')]: 55000 }));
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(!demoMode);
  const persistTransactions = (items) => { setTransactions(items); localStorage.setItem('fintrack_transactions', JSON.stringify(items)); };
  const notify = (message, type = 'success') => { setToast({ message, type }); window.setTimeout(() => setToast(null), 3000); };
  useEffect(() => {
    const resetFinances = () => {
      setTransactions([]);
      setBudgets({});
      setToast(null);
    };
    window.addEventListener('fintrack:reset-finances', resetFinances);
    return () => window.removeEventListener('fintrack:reset-finances', resetFinances);
  }, []);
  useEffect(() => {
    if (demoMode || !localStorage.getItem('fintrack_token')) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const month = dayjs().format('YYYY-MM');
        const [transactionResponse, budgetResponse] = await Promise.all([
          api.get('/transactions', { params: { limit: 100 } }),
          api.get('/budget', { params: { month } }),
        ]);
        setTransactions(transactionResponse.data.data.items);
        if (budgetResponse.data.data.budget) {
          setBudgets({ [month]: budgetResponse.data.data.budget.limit });
        }
      } catch (error) {
        notify(error.response?.data?.message || 'Unable to load your finances', 'error');
      } finally { setLoading(false); }
    };
    void fetchData();
  }, []);
  const saveTransaction = async (values, id) => {
    const normalized = { ...values, amount: Number(values.amount), date: dayjs(values.date).toISOString() };
    if (demoMode) {
      if (id) persistTransactions(transactions.map((item) => item._id === id ? { ...item, ...normalized } : item));
      else persistTransactions([{ ...normalized, _id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...transactions]);
    } else {
      const { data } = id ? await api.put(`/transactions/${id}`, normalized) : await api.post('/transactions', normalized);
      const saved = data.data.transaction;
      setTransactions(id ? transactions.map((item) => item._id === id ? saved : item) : [saved, ...transactions]);
    }
    notify(id ? 'Transaction updated' : 'Transaction added');
  };
  const deleteTransaction = async (id) => { if (!demoMode) await api.delete(`/transactions/${id}`); const next = transactions.filter((item) => item._id !== id); if (demoMode) persistTransactions(next); else setTransactions(next); notify('Transaction deleted'); };
  const setBudget = async (month, limit) => { if (!demoMode) await api.post('/budget', { month, limit: Number(limit) }); const next = { ...budgets, [month]: Number(limit) }; setBudgets(next); if (demoMode) localStorage.setItem('fintrack_budgets', JSON.stringify(next)); notify('Monthly budget saved'); };
  const value = { transactions, budgets, toast, loading, notify, saveTransaction, deleteTransaction, setBudget };
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
export const useFinance = () => useContext(FinanceContext);
