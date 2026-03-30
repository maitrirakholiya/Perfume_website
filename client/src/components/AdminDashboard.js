import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, pending: 0, products: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          axios.get('/api/orders', { headers: { Authorization: `Bearer ${user?.token}` } }),
          axios.get('/api/products'),
        ]);
        const orders = ordersRes.data || [];
        const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
        const pending = orders.filter(o => o.status === 'pending').length;
        setStats({
          orders: orders.length,
          revenue,
          pending,
          products: productsRes.data?.length || 0,
        });
      } catch (e) {
        console.error('Dashboard stats error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  const cards = [
    { icon: '📦', label: 'Total Orders', value: stats.orders, color: '#d4006a' },
    { icon: '⏳', label: 'Pending Orders', value: stats.pending, color: '#f59e0b' },
    { icon: '💰', label: 'Total Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}`, color: '#2e7d32' },
    { icon: '🌸', label: 'Products', value: stats.products, color: '#7b1fa2' },
  ];

  return (
    <div className="admin-dashboard-intro">
      <div className="admin-view-header">
        <h3>Dashboard Overview</h3>
        <p className="sec-label" style={{ margin: 0 }}>Welcome back, {user?.name || 'Admin'} 👋</p>
      </div>

      <div className="dashboard-stats" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' }}>
        {cards.map(c => (
          <div key={c.label} className="stat-card" style={{ borderTop: `4px solid ${c.color}` }}>
            <span style={{ fontSize: '2rem' }}>{c.icon}</span>
            <span className="label" style={{ fontSize: '0.8rem', color: '#888', display: 'block', margin: '8px 0 4px' }}>{c.label}</span>
            <span className="value" style={{ fontSize: '1.8rem', fontWeight: 700, color: c.color }}>
              {loading ? '…' : c.value}
            </span>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.6rem', marginTop: 0 }}>🌸 Welcome to Lumière Admin</h4>
        <p style={{ color: '#666', lineHeight: 1.7 }}>
          This is your control center. Use the sidebar to:
        </p>
        <ul style={{ color: '#666', lineHeight: 2, paddingLeft: '20px' }}>
          <li><strong>Products</strong> — Add, edit, or delete fragrances from your collection</li>
          <li><strong>Categories</strong> — Manage fragrance families</li>
          <li><strong>Orders</strong> — View, approve, reject and track customer orders</li>
        </ul>
        <p style={{ color: '#d4006a', fontWeight: 500, marginTop: '12px' }}>
          All changes reflect instantly on the storefront.
        </p>
      </div>
    </div>
  );
}
