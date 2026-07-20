import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useFinance } from '../context/FinanceContext.jsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants.js';

export default function TransactionForm({ transaction, onDone }) {
  const { saveTransaction } = useFinance();
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { title: '', amount: '', type: 'Expense', category: 'Food', note: '', date: dayjs().format('YYYY-MM-DD') } });
  useEffect(() => { if (transaction) reset({ ...transaction, date: dayjs(transaction.date).format('YYYY-MM-DD') }); }, [transaction, reset]);
  const type = watch('type'); const categories = type === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const submit = async (values) => { await saveTransaction(values, transaction?._id); onDone(); };
  return <form className="form-grid" onSubmit={handleSubmit(submit)}>
    <label className="field span-2"><span>Title</span><input autoFocus placeholder="e.g. Grocery shopping" {...register('title', { required: 'Title is required', minLength: { value: 2, message: 'Use at least 2 characters' } })} />{errors.title && <small>{errors.title.message}</small>}</label>
    <label className="field"><span>Amount (₹)</span><input type="number" step="0.01" placeholder="0.00" {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be greater than zero' } })} />{errors.amount && <small>{errors.amount.message}</small>}</label>
    <label className="field"><span>Date</span><input type="date" {...register('date', { required: true })} /></label>
    <label className="field"><span>Type</span><select {...register('type')}><option>Expense</option><option>Income</option></select></label>
    <label className="field"><span>Category</span><select {...register('category')}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
    <label className="field span-2"><span>Note <em>Optional</em></span><textarea rows="3" placeholder="Add details about this transaction" {...register('note', { maxLength: 500 })} /></label>
    <div className="form-actions span-2"><button type="button" className="button secondary" onClick={onDone}>Cancel</button><button className="button primary" disabled={isSubmitting}>{transaction ? 'Save changes' : 'Add transaction'}</button></div>
  </form>;
}
