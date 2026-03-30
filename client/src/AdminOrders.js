import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Admin.css';

export default function AdminOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/orders', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setOrders(res.data);
    } catch (err) {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await axios.put(`/api/orders/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setOrders(orders => orders.map(o => o._id === id ? { ...o, status } : o));
    } catch {
      alert('Failed to update order status');
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order permanently?')) return;
    try {
      await axios.delete(`/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      setOrders(prev => prev.filter(o => o._id !== id));
    } catch { alert('Failed to delete order'); }
  };

  if (loading) return <div className="admin-loading">Loading orders...</div>;
  if (error) return <div className="admin-error">{error}</div>;

  return (
    <div className="admin-orders">
      <div className="admin-view-header">
        <h3>Customer Orders</h3>
        <p className="sec-label">{orders.length} total orders</p>
      </div>

      <div className="admin-card" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer Details</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#666' }}>#{order._id.slice(-6).toUpperCase()}</div>
                  <div style={{ fontSize: '0.75rem', color: '#999' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{order.customer?.name || (order.user?.name || 'Guest')}</div>
                  <div style={{ fontSize: '0.8rem', color: '#777' }}>{order.customer?.email || order.user?.email}</div>
                  <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '4px', maxWidth: '200px' }}>{order.customer?.address}</div>
                </td>
                <td>
                  {order.items?.length > 0 ? order.items.map((i, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <span style={{ color: '#444' }}>{i.product?.name || `Item #${idx + 1}`}</span>
                      <span style={{ color: '#888', marginLeft: '5px' }}>× {i.quantity || 1}</span>
                    </div>
                  )) : <span style={{ color: '#ccc', fontSize: '0.8rem' }}>No items</span>}
                </td>
                <td style={{ fontWeight: 600, color: '#d4006a' }}>₹{order.total?.toLocaleString()}</td>
                <td>
                  <span className={`status-badge status-${order.status?.toLowerCase()}`}>
                    {order.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="admin-actions" style={{ justifyContent: 'flex-end', gap: '8px' }}>
                    {order.status === 'pending' && (
                      <>
                        <button className="btn-pk" style={{ padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => handleStatus(order._id, 'approved')}>Approve</button>
                        <button className="btn-out" style={{ padding: '6px 12px', fontSize: '0.75rem' }} onClick={() => handleStatus(order._id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {order.status === 'approved' && (
                      <button className="btn-pk" style={{ padding: '6px 12px', fontSize: '0.75rem', background: '#7b1fa2' }} onClick={() => handleStatus(order._id, 'shipped')}>Mark Shipped</button>
                    )}
                    {order.status === 'shipped' && (
                      <button className="btn-pk" style={{ padding: '6px 12px', fontSize: '0.75rem', background: '#2e7d32' }} onClick={() => handleStatus(order._id, 'delivered')}>Mark Delivered</button>
                    )}
                    <button onClick={() => deleteOrder(order._id)} className="btn-del" title="Delete record" style={{ padding: '6px' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
