import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
export default function Toast({ toast }) { if (!toast) return null; const Icon = toast.type === 'error' ? FiXCircle : FiCheckCircle; return <div className={`toast ${toast.type}`}><Icon />{toast.message}</div>; }

