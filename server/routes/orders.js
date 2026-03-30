const express = require('express');
const Order = require('../models/Order');
const router = express.Router();

// Place an order
router.post('/', async (req, res) => {
  try {
    const { userId, items, total, customer } = req.body;
    // Only name and email are required; address is optional
    if (!customer || !customer.name || !customer.email) {
      return res.status(400).json({ message: 'Customer name and email are required' });
    }
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    const order = await Order.create({ 
      user: userId || null, 
      customer: {
        name: customer.name,
        email: customer.email,
        address: customer.address || 'Not provided'
      }, 
      items, 
      total: total || 0, 
      status: 'pending' 
    });
    res.status(201).json(order);
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ message: 'Order creation failed', error: err.message });
  }
});

// Get orders for a user (by userId or email)
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const email = req.query.email;
    
    const query = { $or: [{ user: userId }] };
    if (email) {
      query.$or.push({ 'customer.email': email });
    }

    // Fetch without populate first to avoid ObjectId cast errors for fallback IDs
    const orders = await Order.find(query).lean().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('Fetch orders error:', err);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Admin: get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().lean().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch all orders' });
  }
});

// Admin: approve/reject order
router.put('/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const order = await Order.findByIdAndUpdate(req.params.orderId, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Status update failed' });
  }
});

// Admin: delete an order
router.delete('/:orderId', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;
