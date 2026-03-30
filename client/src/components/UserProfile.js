import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function UserProfile() {
  const userJSON = localStorage.getItem('lumiere_user');
  const u = userJSON ? JSON.parse(userJSON) : null;

  const [form, setForm] = useState({ name: u?.name || '', address: u?.address || '', phone: u?.phone || '' });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  if (!u) return (
    <div className="orders-empty-state">
      <div className="orders-empty-icon">👤</div>
      <h2>Please Login</h2>
      <p>You need to be logged in to view your profile.</p>
      <Link to="/" className="btn-pk">Go to Home</Link>
    </div>
  );

  const handleSave = async e => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await axios.put('/api/auth/profile', {
        id: u.id || u._id,
        name: form.name,
        address: form.address,
        phone: form.phone,
      });
      const updated = { ...u, ...form };
      localStorage.setItem('lumiere_user', JSON.stringify(updated));
      setStatus('success');
      setMsg('Profile updated successfully!');
    } catch (err) {
      setStatus('error');
      setMsg(err.response?.data?.message || 'Update failed. Try again.');
    }
  };

  return (
    <div className="orders-container">
      <div className="orders-header">
        <div className="orders-header-text">
          <span className="sec-label">✦ Your Account ✦</span>
          <h2 className="sec-title">My Profile</h2>
        </div>
        <Link to="/" className="btn-out">← Back to Shop</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
        {/* Avatar card */}
        <div className="order-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg,#ffb6c1,#d4006a)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '2rem', color: '#fff', fontWeight: 700 }}>
            {(u.name || u.email || 'U')[0].toUpperCase()}
          </div>
          <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.3rem', color: '#333', margin: '0 0 4px' }}>{u.name || 'User'}</h3>
          <p style={{ color: '#aaa', fontSize: '0.85rem', margin: '0 0 16px' }}>{u.email}</p>
          {u.isAdmin && <span style={{ background: '#ffebee', color: '#c62828', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>Admin Account</span>}
          <div style={{ marginTop: '20px' }}>
            <Link to="/orders" className="btn-pk" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', padding: '10px' }}>📦 My Orders</Link>
          </div>
        </div>

        {/* Edit form */}
        <div className="order-card" style={{ padding: '28px' }}>
          <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.3rem', margin: '0 0 20px', color: '#333' }}>Edit Profile</h3>
          <form onSubmit={handleSave}>
            {[
              { label: 'Full Name', key: 'name', placeholder: 'Your full name', type: 'text' },
              { label: 'Phone Number', key: 'phone', placeholder: '+91 XXXXX XXXXX', type: 'tel' },
              { label: 'Delivery Address', key: 'address', placeholder: 'Your delivery address', type: 'text' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: '#666', fontWeight: 500 }}>{f.label}</label>
                <input
                  type={f.type}
                  className="cf-in"
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  style={{ margin: 0 }}
                />
              </div>
            ))}
            {status === 'error' && <p className="banner-err">{msg}</p>}
            {status === 'success' && <p className="banner-ok">✅ {msg}</p>}
            <button type="submit" className="btn-pk wide" disabled={status === 'loading'} style={{ marginTop: '8px' }}>
              {status === 'loading' ? 'Saving…' : 'Save Changes →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
