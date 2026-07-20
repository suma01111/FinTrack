import { FiArrowDownLeft, FiArrowUpRight } from 'react-icons/fi';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import EmptyState from './EmptyState.jsx';
export default function RecentTransactions({ items }) {
  if (!items.length) return <EmptyState />;
  return <div className="transaction-list">{items.map((item) => <div className="transaction-row" key={item._id}><span className={`transaction-icon ${item.type.toLowerCase()}`}>{item.type === 'Income' ? <FiArrowDownLeft /> : <FiArrowUpRight />}</span><div className="transaction-name"><strong>{item.title}</strong><span>{item.category} • {formatDate(item.date, 'DD MMM')}</span></div><strong className={item.type === 'Income' ? 'money income' : 'money expense'}>{item.type === 'Income' ? '+' : '-'}{formatCurrency(item.amount)}</strong></div>)}</div>;
}

