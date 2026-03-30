import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminCategories({ user }) {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`/api/categories/${editId}`, { name, description: desc }, { headers: { Authorization: `Bearer ${user.token}` } });
      } else {
        await axios.post('/api/categories', { name, description: desc }, { headers: { Authorization: `Bearer ${user.token}` } });
      }
      setName('');
      setDesc('');
      setEditId(null);
      fetchCategories();
    } catch (error) {
      alert('Error saving category');
    }
  };

  const handleEdit = (c) => {
    setName(c.name);
    setDesc(c.description || '');
    setEditId(c._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await axios.delete(`/api/categories/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      fetchCategories();
    } catch (err) {
      alert('Error deleting category');
    }
  };

  return (
    <div className="admin-categories">
      <div className="admin-view-header">
        <h3>Manage Categories</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="admin-form">
        <h4>{editId ? 'Edit Category' : 'Add New Category'}</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(300px, 2fr) auto', gap: '15px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Category Name" 
            value={name} 
            required 
            onChange={(e) => setName(e.target.value)} 
            className="cf-in" 
          />
          <input 
            type="text" 
            placeholder="Description" 
            value={desc} 
            onChange={(e) => setDesc(e.target.value)} 
            className="cf-in" 
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn-pk">{editId ? 'Update' : 'Add'}</button>
            {editId && <button type="button" className="btn-out" onClick={() => { setEditId(null); setName(''); setDesc(''); }}>Cancel</button>}
          </div>
        </div>
      </form>

      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c._id}>
                <td style={{ fontWeight: 500, color: '#333' }}>{c.name}</td>
                <td style={{ color: '#666' }}>{c.description}</td>
                <td className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                  <button onClick={() => handleEdit(c)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(c._id)} className="btn-del">Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem' }}>No categories found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
