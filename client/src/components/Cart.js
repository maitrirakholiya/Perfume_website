import React, { useState } from 'react';
import axios from 'axios';

const Cart = ({ cart, onRemove, onCheckout }) => {
  const [show, setShow] = useState(false);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const handleCheckout = async () => {
    try {
      // Placeholder: Replace with real user ID and token
      const user = JSON.parse(localStorage.getItem('user'));
      await axios.post('/api/orders', {
        userId: user?.id,
        items: cart.map(item => ({ product: item._id, quantity: 1 })),
        total,
      }, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      onCheckout();
    } catch (err) {
      alert('Checkout failed');
    }
  };
  return (
    <div className="cart-container">
      <button className="cart-toggle" onClick={() => setShow(!show)}>
        Cart ({cart.length})
      </button>
      {show && (
        <div className="cart-dropdown">
          <h4>Your Cart</h4>
          {cart.length === 0 ? <p>Cart is empty</p> : (
            <ul>
              {cart.map((item, idx) => (
                <li key={idx}>
                  {item.name} - ₹{item.price}
                  <button onClick={() => onRemove(idx)}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          <div className="cart-total">Total: ₹{total}</div>
          <button disabled={!cart.length} onClick={handleCheckout}>Checkout</button>
        </div>
      )}
    </div>
  );
};

export default Cart;
