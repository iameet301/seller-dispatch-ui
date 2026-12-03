import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  ScrollText,
  LogOut,
  Layers,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard / Overview',
  '/inventory': 'Inventory / SKUs',
  '/batches': 'Batches & Pick-Lists',
  '/ledger': 'Stock Ledger Audit Trail',
};

export default function Layout() {
  const { seller, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const title = Object.entries(PAGE_TITLES).find(([path]) => pathname.startsWith(path))?.[1] || 'Overview';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Layers size={18} /></div>
          <span>Seller Dispatch</span>
        </div>

        <nav className="nav-list">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/inventory" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Package size={18} /> Inventory SKUs
          </NavLink>
          <NavLink to="/batches" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ClipboardList size={18} /> Pick-Lists & Batches
          </NavLink>
          <NavLink to="/ledger" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ScrollText size={18} /> Stock Ledger
          </NavLink>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={16} /> Sign Out
        </button>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="store-pill">
            <Store size={15} color="#4f46e5" />
            <span>{seller?.businessName || 'Seller Store'}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}