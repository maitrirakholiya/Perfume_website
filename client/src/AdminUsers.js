import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminUsers({ user }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchUsersAndStats();
  }, []);

  const fetchUsersAndStats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [resUsers, resStats] = await Promise.all([
        axios.get('/api/users', config),
        axios.get('/api/users/stats', config)
      ]);
      setUsers(resUsers.data);
      setStats(resStats.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching user reports');
    }
  };

  const handleViewOrders = async (u) => {
    setSelectedUser(u);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.get(`/api/users/${u._id}/orders`, config);
      setUserOrders(res.data);
      setShowModal(true);
    } catch (err) {
      alert('Error fetching user orders');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

  return (
    <div className="admin-orders">
      <div className="admin-view-header" style={{ marginBottom: '24px' }}>
        <h3>User Activity Reports</h3>
      </div>

      {stats && (
        <div className="dashboard-stats" style={{ marginBottom: '30px' }}>
          <div className="stat-card" style={{ background: '#f8bbd0', borderColor: '#f48fb1' }}>
            <span className="label" style={{ color: '#880e4f' }}>Total Registered Users</span>
            <span className="value" style={{ color: '#c2185b' }}>{stats.totalUsers}</span>
          </div>
          <div className="stat-card" style={{ background: '#e3f2fd', borderColor: '#90caf9' }}>
            <span className="label" style={{ color: '#0d47a1' }}>New Signups (This Month)</span>
            <span className="value" style={{ color: '#1565c0' }}>{stats.newUsersMonth}</span>
          </div>
          <div className="stat-card" style={{ background: '#e8f5e9', borderColor: '#a5d6a7' }}>
            <span className="label" style={{ color: '#1b5e20' }}>Logins Today</span>
            <span className="value" style={{ color: '#2e7d32' }}>{stats.activeToday}</span>
          </div>
        </div>
      )}

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
          <h4 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: '1.4rem' }}>User Directory</h4>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Joined Date</th>
                <th>Last Login</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#333' }}>{u.name || 'Unnamed'} {u.isAdmin && <span style={{ fontSize: '0.65rem', background: '#ffebee', color: '#c62828', padding: '2px 6px', borderRadius: '10px', marginLeft: '6px' }}>ADMIN</span>}</div>
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>{u.email}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: '#555' }}>{formatDate(u.createdAt)}</td>
                  <td style={{ fontSize: '0.85rem', color: '#555' }}>{u.lastLogin ? formatDate(u.lastLogin) : 'Never logged back in'}</td>
                  <td><span className="status-badge" style={{ background: '#f3e5f5', color: '#6a1b9a' }}>{u.orderCount} Orders</span></td>
                  <td style={{ fontWeight: 600 }}>{u.totalSpent > 0 ? inr(u.totalSpent) : '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleViewOrders(u)}>View Orders</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedUser && (
        <div className="modal-bg" onClick={() => setShowModal(false)} style={{ zIndex: 9999 }}>
          <div className="auth-modal" style={{ maxWidth: '600px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowModal(false)}>✕</button>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem', marginBottom: '8px', color: '#d4006a' }}>
              Order History: {selectedUser.name || selectedUser.email}
            </h3>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '20px' }}>
              {userOrders.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#888', padding: '20px' }}>This user hasn't placed any orders yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {userOrders.map(o => (
                    <div key={o._id} style={{ border: '1px solid #eee', borderRadius: '8px', padding: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid #f9f9f9', paddingBottom: '10px' }}>
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.85rem', color: '#999' }}>ORDER ID</strong>
                          <span style={{ fontSize: '0.95rem' }}>#{o._id.substring(0, 8).toUpperCase()}</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong style={{ display: 'block', fontSize: '0.85rem', color: '#999' }}>DATE</strong>
                          <span style={{ fontSize: '0.95rem', color: '#555' }}>{formatDate(o.createdAt)}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#333' }}>
                            {o.items.length} items ordered
                          </p>
                          <span style={{ display: 'inline-block', padding: '4px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600, background: o.status === 'delivered' ? '#e8f5e9' : '#fff3e0', color: o.status === 'delivered' ? '#2e7d32' : '#e65100', textTransform: 'uppercase' }}>
                            {o.status}
                          </span>
                        </div>
                        <strong style={{ fontSize: '1.1rem', color: '#d4006a' }}>{inr(o.total)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
