import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductDetails from './ProductDetails';

const ProductList = ({ onAddToCart }) => {
  const [selected, setSelected] = useState(null);
  const [products, setProducts] = useState([]);
  useEffect(() => {
    axios.get('/api/products').then(res => setProducts(res.data));
  }, []);

  return (
    <section className="product-list">
      <h2>Featured Perfumes</h2>
      <div className="products">
        {products.map(product => (
          <div className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} onClick={() => setSelected(product)} style={{cursor:'pointer'}} />
            <h3>{product.name}</h3>
            <p>₹{product.price}</p>
            <button onClick={() => onAddToCart(product)}>Add to Cart</button>
          </div>
        ))}
      </div>
      <ProductDetails product={selected} onClose={() => setSelected(null)} />
    </section>
  );
};

export default ProductList;
