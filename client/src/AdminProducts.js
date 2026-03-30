import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FALLBACK_PERFUMES = [
  { name: 'Rose Élégante', family: 'Floral', ml: '50 ml', notes: 'Damask Rose · Peony · White Musk', price: 4199, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: false },
  { name: 'Midnight Oud', family: 'Oriental', ml: '100 ml', notes: 'Oud · Amber · Vanilla', price: 6799, image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80', bg: '#f8bbd0', isNewProduct: false },
  { name: 'Pink Blossom', family: 'Floral', ml: '75 ml', notes: 'Cherry Blossom · Magnolia · Cashmere', price: 3799, image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: true },
  { name: 'Mystic Aura', family: 'Woody', ml: '50 ml', notes: 'Sandalwood · Iris · Cedar', price: 5099, image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80', bg: '#f3e5f5', isNewProduct: false },
  { name: 'Citrus Aura', family: 'Fresh', ml: '100 ml', notes: 'Bergamot · Lemon · White Cedar', price: 3399, image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80', bg: '#fff8e1', isNewProduct: false },
  { name: 'Santal Bloom', family: 'Woody', ml: '75 ml', notes: 'Sandalwood · Tonka · Jasmine', price: 5499, image: 'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?auto=format&fit=crop&w=800&q=80', bg: '#fce4ec', isNewProduct: true },
];

export default function AdminProducts({ user }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editId, setEditId] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '', price: '', image: '', description: '', 
    category: '', family: '', ml: '', notes: '', bg: '#fce4ec', isNewProduct: false
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('This will import the 6 default fragrances into your database. Continue?')) return;
    setIsSeeding(true);
    try {
      for (const p of FALLBACK_PERFUMES) {
        await axios.post('/api/products', p, { headers: { Authorization: `Bearer ${user.token}` } });
      }
      alert('Default products imported successfully!');
      fetchProducts();
    } catch (err) {
      alert('Error seeding products');
    } finally {
      setIsSeeding(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`/api/products/${editId}`, form, { headers: { Authorization: `Bearer ${user.token}` } });
      } else {
        await axios.post('/api/products', form, { headers: { Authorization: `Bearer ${user.token}` } });
      }
      setEditId(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      alert('Error saving product');
    }
  };

  const resetForm = () => {
    setForm({
      name: '', price: '', image: '', description: '', 
      category: '', family: '', ml: '', notes: '', bg: '#fce4ec', isNewProduct: false
    });
  };

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post('/api/upload', formData, config);
      setForm(prev => ({ ...prev, image: data }));
      setUploading(false);
    } catch (error) {
      console.error(error);
      alert('Error uploading image');
      setUploading(false);
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name, price: p.price, image: p.image, description: p.description || '',
      category: p.category?._id || p.category || '', family: p.family || '', ml: p.ml || '', 
      notes: p.notes || '', bg: p.bg || '#fce4ec', isNewProduct: p.isNewProduct || false
    });
    setEditId(p._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? This act is permanent.')) return;
    try {
      await axios.delete(`/api/products/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      fetchProducts();
    } catch (err) {
      alert('Error deleting product');
    }
  };

  return (
    <div className="admin-products">
      <div className="admin-view-header">
        <h3>Manage Products</h3>
        {products.length === 0 && (
          <button className="btn-out" onClick={handleSeed} disabled={isSeeding}>
            {isSeeding ? 'Importing...' : '✦ Import Default Products'}
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="admin-card product-form-premium" style={{ marginBottom: '40px' }}>
        <div className="admin-form-header" style={{ marginBottom: '24px', borderBottom: '1px solid #f0f0f0', paddingBottom: '15px' }}>
          <h4 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem', color: '#333' }}>
            {editId ? '✧ Edit Fragrance Details' : '✦ Add New Fragrance'}
          </h4>
          <p style={{ margin: '5px 0 0', fontSize: '0.85rem', color: '#888' }}>
            Fill in the details below to update your collection.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
          <div className="form-group">
            <label className="ad-label">Product Name</label>
            <input type="text" name="name" placeholder="e.g. Rose Élégante" value={form.name} required onChange={handleChange} className="cf-in" />
          </div>
          <div className="form-group">
            <label className="ad-label">Price (INR)</label>
            <input type="number" name="price" placeholder="4199" value={form.price} required onChange={handleChange} className="cf-in" />
          </div>
          <div className="form-group">
            <label className="ad-label">Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="cf-in">
              <option value="">Select Category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="ad-label">Fragrance Family</label>
            <input type="text" name="family" placeholder="e.g. Floral" value={form.family} onChange={handleChange} className="cf-in" />
          </div>
          <div className="form-group">
            <label className="ad-label">Volume (ml)</label>
            <input type="text" name="ml" placeholder="e.g. 50 ml" value={form.ml} onChange={handleChange} className="cf-in" />
          </div>
          <div className="form-group">
            <label className="ad-label">Background Color</label>
            <input type="text" name="bg" placeholder="#fce4ec" value={form.bg} onChange={handleChange} className="cf-in" />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="ad-label">Key Fragrance Notes</label>
            <input type="text" name="notes" placeholder="e.g. Damask Rose · Peony · White Musk" value={form.notes} onChange={handleChange} className="cf-in" />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="ad-label">Product Image</label>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <input type="file" accept="image/*" onChange={uploadFileHandler} style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', background: '#fcfcfc', color: '#555', cursor: 'pointer' }} />
              {form.image && (
                <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd', flexShrink: 0 }}>
                  <img src={form.image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} crossOrigin="anonymous" />
                </div>
              )}
            </div>
            {uploading && <small style={{ color: '#d4006a', marginTop: '4px', display: 'block' }}>Uploading image...</small>}
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="ad-label">Description</label>
            <textarea name="description" placeholder="Describe the essence of this fragrance..." value={form.description} onChange={handleChange} className="cf-in" style={{ minHeight: '80px', fontFamily: 'inherit', paddingTop: '12px' }}></textarea>
          </div>
        </div>
        
        <div style={{ marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0 0', borderTop: '1px solid #f0f0f0' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', color: '#555' }}>
            <input type="checkbox" name="isNewProduct" checked={form.isNewProduct} onChange={handleChange} style={{ width: '18px', height: '18px' }} />
            Show "New Arrival" tag on storefront
          </label>
          <div style={{ display: 'flex', gap: '12px' }}>
            {editId && <button type="button" className="btn-out" onClick={() => { setEditId(null); resetForm(); }}>Cancel Edit</button>}
            <button type="submit" className="btn-pk" style={{ padding: '12px 30px' }}>{editId ? 'Save Changes' : '✦ Publish Fragrance'}</button>
          </div>
        </div>
      </form>

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Image</th>
                <th>Product Details</th>
                <th>Price</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: p.bg || '#fce4ec', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      <img src={p.image} alt={p.name} crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#333', marginBottom: '4px' }}>{p.name} {p.isNewProduct && <span style={{fontSize: '0.65rem', background: '#ffebee', color: '#c62828', padding: '2px 6px', borderRadius: '10px', marginLeft: '6px', verticalAlign: 'middle'}}>NEW</span>}</div>
                    <div style={{ fontSize: '0.8rem', color: '#888' }}>{p.family} • {p.ml}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>₹{p.price}</td>
                  <td>
                    {p.category ? 
                      <span style={{ background: '#f5f5f5', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', color: '#666' }}>{p.category.name || p.category}</span> 
                      : <span style={{ color: '#ccc' }}>-</span>}
                  </td>
                  <td className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                    <button onClick={() => handleEdit(p)} className="btn-edit" title="Edit Product">Edit</button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(p._id || p.id); }} className="btn-del" title="Delete Product" style={{ fontWeight: 'bold' }}>Delete</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>No products found in database. Use <b>Import Default Products</b> above to start.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
