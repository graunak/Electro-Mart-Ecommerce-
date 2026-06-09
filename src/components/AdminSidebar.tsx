import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import './AdminSidebar.css';

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const links = [
    { path: '/admin', label: '📊 Dashboard', exact: true },
    { path: '/admin/products', label: '📦 Products' },
    { path: '/admin/orders', label: '📋 Orders' },
    { path: '/admin/users', label: '👥 Users' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        ELECTRO<span>MART</span>
      </div>
      <div className="admin-sidebar-label">Admin Panel</div>
      <nav className="admin-sidebar-nav">
        {links.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={
              link.exact
                ? location.pathname === link.path ? 'active' : ''
                : location.pathname.startsWith(link.path) ? 'active' : ''
            }
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-bottom">
        <button onClick={() => navigate('/')}>← Back to Store</button>
        <button onClick={handleLogout} style={{ marginTop: 8 }}>Logout</button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
