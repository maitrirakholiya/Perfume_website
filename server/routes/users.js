const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// GET all users (Admin only)
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    // Also attach order counts
    const usersWithOrders = await Promise.all(users.map(async (u) => {
      const orders = await Order.find({ user: u._id });
      const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
      return { ...u._doc, orderCount: orders.length, totalSpent };
    }));
    res.json(usersWithOrders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET users stats (Admin only)
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsersMonth = await User.countDocuments({ createdAt: { $gte: startOfMonth } });
    
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const activeToday = await User.countDocuments({ lastLogin: { $gte: startOfDay } });

    res.json({
      totalUsers,
      newUsersMonth,
      activeToday
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET specific user orders (Admin only)
router.get('/:id/orders', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
