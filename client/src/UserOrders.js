import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useOutletContext } from 'react-router-dom';

export default function UserOrders() {
  const { user } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const fetchOrders = async () => {
      try {
        const id = user.id || user._id;
        const email = user.email || '';
        const res = await axios.get(`/api/orders/${id}`, {
          params: { email },
          headers: user.token ? { Authorization: `Bearer ${user.token}` } : {}
        });
        setOrders(res.data);
      } catch (err) {
        setError('Failed to fetch orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="orders-empty-state">
        <div className="orders-empty-icon">👤</div>
        <h2>Please Login</h2>
        <p>You need to be logged in to view your order history.</p>
        <Link to="/" className="btn-pk">Go to Home</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="orders-loading">
        <div className="loading-spinner">🌸</div>
        <p>Loading your fragrance journey...</p>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <div className="orders-header-text">
          <span className="sec-label">✦ Your History ✦</span>
          <h2 className="sec-title">My Orders</h2>
        </div>
        <Link to="/" className="btn-out">← Back to Shop</Link>
      </div>

      {error && <div className="orders-error">{error}</div>}

      {orders.length === 0 ? (
        <div className="orders-empty-state">
          <div className="orders-empty-icon">🛍️</div>
          <h2>No Orders Yet</h2>
          <p>You haven't placed any orders with Lumière Paris yet. Your future scents are waiting!</p>
          <Link to="/" className="btn-pk">Explore Collection</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order, idx) => (
            <div className="order-card" key={order._id} style={{ animationDelay: `${idx * 100}ms` }}>
              <div className="order-card-head">
                <div className="order-meta">
                  <span className="order-id">Order ID: #{order._id.slice(-8).toUpperCase()}</span>
                  <span className="order-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className={`order-status-badge status-${order.status?.toLowerCase() || 'pending'}`}>
                  {order.status || 'Pending'}
                </div>
              </div>

              <div className="order-items">
                {order.items.map((item, i) => (
                  <div className="order-item-row" key={i}>
                    <div className="order-item-img" style={{ background: '#fce4ec' }}>
                      <img src={item.product?.image || 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=100&q=80'} alt="" />
                    </div>
                    <div className="order-item-info">
                      <p className="order-item-name">{item.product?.name || 'Fragrance Product'}</p>
                      <p className="order-item-qty">Quantity: {item.quantity}</p>
                    </div>
                    <div className="order-item-price">
                      ₹{(item.product?.price || 0) * item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-card-foot">
                <div className="order-total-label">Grand Total</div>
                <div className="order-total-value">₹{order.total?.toLocaleString('en-IN')}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
