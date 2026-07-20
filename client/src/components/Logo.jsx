import { FiBarChart2 } from 'react-icons/fi';
export default function Logo({ compact = false }) { return <div className="logo"><span className="logo-mark"><FiBarChart2 /></span>{!compact && <span>Fin<span>Track</span></span>}</div>; }

