import { FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';
import { formatCurrency } from '../utils/formatters.js';
export default function StatCard({ label, value, icon: Icon, tone = 'indigo', trend, negative = false }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon /></div><div className="stat-main"><p>{label}</p><h3 className={negative ? 'text-danger' : ''}>{formatCurrency(value, true)}</h3>{trend && <span className={trend >= 0 ? 'trend up' : 'trend down'}>{trend >= 0 ? <FiArrowUpRight /> : <FiArrowDownRight />}{Math.abs(trend)}% <em>this month</em></span>}</div></article>;
}

