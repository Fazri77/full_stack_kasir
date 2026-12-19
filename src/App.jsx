import { useState } from 'react';
import { Store, ShoppingBag, Package, Users, Receipt, LogOut } from 'lucide-react';
import { clearAuth, getSavedUser } from './utils/api';
import LoginPage from './components/LoginPage';
import PosPage from './components/PosPage';
import ProductsPage from './components/ProductsPage';
import UsersPage from './components/UsersPage';
import TransactionsPage from './components/TransactionsPage';

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [tab, setTab] = useState('pos');

  if (!user) {
    return <LoginPage onLoginSuccess={(u) => setUser(u)} />;
  }

  function handleLogout() {
    clearAuth();
    setUser(null);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar no-print">
        <div className="brand">
          <Store size={24} color="#60a5fa" />
          <span>KasirKu POS</span>
        </div>

        <nav className="nav-list">
          <button className={`nav-btn ${tab === 'pos' ? 'active' : ''}`} onClick={() => setTab('pos')}>
            <ShoppingBag size={18} />
            Kasir / Transaksi
          </button>
          <button className={`nav-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
            <Package size={18} />
            Katalog Produk
          </button>
          <button className={`nav-btn ${tab === 'transactions' ? 'active' : ''}`} onClick={() => setTab('transactions')}>
            <Receipt size={18} />
            Riwayat & Struk
          </button>
          {user.role === 'admin' && (
            <button className={`nav-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
              <Users size={18} />
              Manajemen User
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="name">{user.name}</div>
            <div className="role">{user.role}</div>
          </div>
          <button className="btn btn-outline btn-sm" style={{ background: '#1e293b', color: '#f8fafc', borderColor: '#334155' }} onClick={handleLogout}>
            <LogOut size={14} />
            Keluar
          </button>
        </div>
      </aside>

      <main className="main-content">
        {tab === 'pos' && <PosPage />}
        {tab === 'products' && <ProductsPage />}
        {tab === 'transactions' && <TransactionsPage />}
        {tab === 'users' && user.role === 'admin' && <UsersPage />}
      </main>
    </div>
  );
}
