import React, { useEffect } from 'react';

function stars(r) {
  const f = Math.floor(r || 0);
  return '★'.repeat(f) + (r - f >= 0.4 ? '½' : '') + '☆'.repeat(5 - f - (r - f >= 0.4 ? 1 : 0));
}
function inr(n) { return `₹${(n || 0).toLocaleString('en-IN')}`; }
function mrp(p) { return Math.round(p * 1.28); }

export default function ProductModal({ product, onClose, onAdd }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const fn = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', fn); };
  }, [onClose]);

  if (!product) return null;
  const p = product;
  const orig = mrp(p.price);
  const discount = Math.round(((orig - p.price) / orig) * 100);

  const notesList = p.notes ? p.notes.split('·').map(n => n.trim()).filter(Boolean) : [];

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-modal" onClick={e => e.stopPropagation()}>
        <button className="pm-close" onClick={onClose}>✕</button>

        <div className="pm-body">
          {/* Image */}
          <div className="pm-img-side" style={{ background: p.bg || '#fce4ec' }}>
            {p.isNewProduct && <span className="pm-new-tag">✦ NEW</span>}
            <img src={p.image} alt={p.name} className="pm-img" />
            {discount > 0 && <span className="pm-discount-tag">{discount}% OFF</span>}
          </div>

          {/* Details */}
          <div className="pm-details">
            <span className="pm-family">{p.family} · {p.ml}</span>
            <h2 className="pm-name">{p.name}</h2>

            {p.rating && (
              <div className="pm-rating">
                <span className="stars">{stars(p.rating)}</span>
                <span className="pm-rating-val">{p.rating.toFixed(1)}</span>
                <span className="pm-rating-cnt">({(p.reviews || 0).toLocaleString()} reviews)</span>
              </div>
            )}

            <div className="pm-price-row">
              <span className="pm-price">{inr(p.price)}</span>
              <span className="pm-price-orig">₹{orig.toLocaleString('en-IN')}</span>
            </div>

            {notesList.length > 0 && (
              <div className="pm-notes-sec">
                <p className="pm-section-label">Key Notes</p>
                <div className="pm-notes-chips">
                  {notesList.map(n => (
                    <span key={n} className="pm-note-chip">{n}</span>
                  ))}
                </div>
              </div>
            )}

            {p.description && (
              <div className="pm-desc">
                <p className="pm-section-label">About This Fragrance</p>
                <p className="pm-desc-text">{p.description}</p>
              </div>
            )}

            <div className="pm-perks">
              {['🚚 Free Delivery on ₹2,999+', '📦 Luxury Gift Packaging', '↩️ 30-Day Returns', '✅ 100% Authentic'].map(p => (
                <span key={p} className="pm-perk">{p}</span>
              ))}
            </div>

            <button className="btn-pk wide pm-add-btn" onClick={() => { onAdd(product); onClose(); }}>
              🛍️ Add to Bag · {inr(p.price)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
