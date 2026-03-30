import React from 'react';

const ProductDetails = ({ product, onClose }) => {
  if (!product) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <img src={product.image} alt={product.name} />
        <h2>{product.name}</h2>
        <p>₹{product.price}</p>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. A wonderful fragrance for every occasion.</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default ProductDetails;
