import React, { useState, useEffect, useRef } from 'react';

export default function SearchBar({ products, onProductClick }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const results = query.trim().length > 1
    ? products.filter(p =>
        p.name?.toLowerCase().includes(query.toLowerCase()) ||
        p.family?.toLowerCase().includes(query.toLowerCase()) ||
        p.notes?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  return (
    <div className="search-wrap" ref={ref}>
      <div className="search-input-row">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          placeholder="Search fragrances…"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {query && <button className="search-clear" onClick={() => { setQuery(''); setOpen(false); }}>✕</button>}
      </div>
      {open && results.length > 0 && (
        <div className="search-dropdown">
          {results.map(p => (
            <div key={p.id || p._id} className="search-item" onClick={() => { onProductClick(p); setQuery(''); setOpen(false); }}>
              <div className="search-thumb" style={{ background: p.bg || '#fce4ec' }}>
                <img src={p.image} alt={p.name} />
              </div>
              <div className="search-info">
                <p className="search-name">{p.name}</p>
                <p className="search-fam">{p.family} · {p.ml}</p>
              </div>
              <span className="search-price">₹{p.price?.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      )}
      {open && query.length > 1 && results.length === 0 && (
        <div className="search-dropdown">
          <p style={{ padding: '16px', color: '#aaa', textAlign: 'center', fontSize: '0.88rem' }}>No fragrances found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
