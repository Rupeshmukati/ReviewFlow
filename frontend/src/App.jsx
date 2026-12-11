import { Bell, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import OnboardShop from './pages/OnboardShop.jsx';
import ScanReview from './pages/ScanReview.jsx';
import ShopDetails from './pages/ShopDetails.jsx';
import ShopList from './pages/ShopList.jsx';
import { api } from './services/api.js';

function AdminLayout({ user, onLogout, loadError }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-backdrop" onClick={() => setMenuOpen(false)} aria-label="मेन्यू बंद करें" />}
      <div className={`sidebar-wrap${menuOpen ? ' sidebar-open' : ''}`}><Sidebar /><button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="मेन्यू बंद करें"><X size={20} /></button></div>
      <div className="main-wrap">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="मेन्यू खोलें"><Menu size={20} /></button><div className="breadcrumbs">ReviewFlow <span>/</span> <strong>{location.pathname.startsWith('/onboard') ? 'नया व्यवसाय' : location.pathname.startsWith('/shops') ? 'व्यवसाय' : 'डैशबोर्ड'}</strong></div><div className="topbar-right"><button className="notification-button" aria-label="सूचनाएं"><Bell size={17} /><i /></button><span className="topbar-divider" /><button className="workspace-button"><span className="avatar mini-avatar">{user.name.slice(0, 1)}</span><span>{user.name} · {user.role}</span><ChevronDown size={14} /></button><button className="logout-button" onClick={onLogout} aria-label="साइन आउट"><LogOut size={16} /></button></div></header>
        <main className="main-content">{loadError && <div className="global-error" role="alert">API से कनेक्ट नहीं हो पाया: {loadError}</div>}<Outlet /></main>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api.getCurrentUser()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!user) {
      setShops([]);
      setLoading(false);
      setLoadError('');
      return;
    }
    setLoading(true);
    api.getShops()
      .then(setShops)
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleLogin(credentials) {
    const result = await api.login(credentials);
    setUser(result.user);
  }

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }

  async function createShop(shop) {
    const created = await api.createShop(shop);
    setShops((current) => [created, ...current]);
    return created;
  }

  async function updateShop(slug, shop) {
    const updated = await api.updateShop(slug, shop);
    setShops((current) => current.map((item) => item.slug === slug ? updated : item));
    return updated;
  }

  async function deleteShop(slug) {
    await api.deleteShop(slug);
    setShops((current) => current.filter((item) => item.slug !== slug));
  }

  return (
    <Routes>
      <Route path="/r/:slug" element={<ScanReview />} />
      <Route path="/login" element={authLoading ? <div className="public-loading">सेशन जाँचा जा रहा है…</div> : <Login user={user} onLogin={handleLogin} />} />
      <Route element={<ProtectedRoute user={user} loading={authLoading} />}>
        <Route element={<AdminLayout user={user} onLogout={handleLogout} loadError={loadError} />}>
          <Route index element={<Dashboard shops={shops} loading={loading} />} />
          <Route path="onboard" element={<OnboardShop shops={shops} onCreate={createShop} onUpdate={updateShop} />} />
          <Route path="shops" element={<ShopList shops={shops} />} />
          <Route path="shops/:slug/edit" element={<OnboardShop shops={shops} onCreate={createShop} onUpdate={updateShop} />} />
          <Route path="shops/:slug" element={<ShopDetails shops={shops} user={user} onDelete={deleteShop} />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
