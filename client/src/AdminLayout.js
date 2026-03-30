import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './Admin.css'; // We'll create a simple CSS file

export default function AdminLayout({ user, onLogout }) {
  const navigate = useNavigate();

  if (!user || !user.isAdmin) {
    return (
      <div className="admin-unauthorized">
        <h2>Unauthorized Access</h2>
        <p>You must be an admin to view this page.</p>
        <button className="btn-pk" onClick={() => navigate('/')}>Return to Store</button>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="logo-icon">🌸</span>
          <div>
            <span className="logo-name">Lumière</span>
            <span className="logo-sub">ADMIN</span>
          </div>
        </div>
        <nav className="admin-nav">
          <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
          <NavLink to="/admin/categories" className={({ isActive }) => isActive ? 'active' : ''}>Categories</NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => isActive ? 'active' : ''}>Products</NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'active' : ''}>Orders</NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'active' : ''}>Users Report</NavLink>
        </nav>
        <div className="admin-sidebar-footer">
          <button className="btn-out" onClick={() => { onLogout(); navigate('/'); }}>Logout Admin</button>
          <br />
          <button className="btn-out btn-back" onClick={() => navigate('/')}>← Storefront</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>Admin Portal</h1>
          <span>Welcome, {user.name || user.email}</span>
        </header>
        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
