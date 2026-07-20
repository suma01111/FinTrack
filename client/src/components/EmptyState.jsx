import { FiInbox } from 'react-icons/fi';
export default function EmptyState({ title = 'Nothing here yet', text = 'Add your first record to get started.' }) { return <div className="empty-state"><FiInbox /><h3>{title}</h3><p>{text}</p></div>; }

