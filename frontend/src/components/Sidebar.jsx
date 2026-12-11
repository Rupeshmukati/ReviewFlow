import { Activity, LayoutDashboard, Plus, Store } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'डैशबोर्ड', icon: LayoutDashboard, end: true },
  { to: '/shops', label: 'मेरे व्यवसाय', icon: Store },
  { to: '/onboard', label: 'नया व्यवसाय', icon: Plus }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark"><Activity size={20} /></span>
        <span>Review<span className="brand-light">Flow</span></span>
      </NavLink>
      <p className="sidebar-label">WORKSPACE</p>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {to === '/onboard' && <span className="nav-shortcut">+</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">?</div>
          <div><strong>ईमानदार फ़ीडबैक</strong><p>हर ग्राहक को अपनी बात कहने का समान मौका दें।</p></div>
        </div>
        <div className="user-chip">
          <div className="avatar">RF</div>
          <div><strong>वर्कस्पेस</strong><span>स्थानीय व्यवसाय</span></div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  );
}
