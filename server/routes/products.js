const express = require('express');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

// GET all products
router.get('/', async (req, res) => {
  try {
    const keyword = req.query.keyword ? { name: { $regex: req.query.keyword, $options: 'i' } } : {};
    const category = req.query.category ? { category: req.query.category } : {};
    const products = await Product.find({ ...keyword, ...category }).populate('category', 'name');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST add product (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, price, image, description, category, family, ml, notes, rating, reviews, bg, isNewProduct } = req.body;
    const product = await Product.create({
      name, price, image, description, category, family, ml, notes, rating, reviews, bg, isNewProduct
    });
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// PUT update product (Admin only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { name, price, image, description, category, family, ml, notes, rating, reviews, bg, isNewProduct } = req.body;
    const product = await Product.findById(req.params.id);
    if (product) {
      product.name = name || product.name;
      product.price = price !== undefined ? price : product.price;
      product.image = image || product.image;
      product.description = description || product.description;
      product.category = category || product.category;
      product.family = family || product.family;
      product.ml = ml || product.ml;
      product.notes = notes || product.notes;
      product.rating = rating !== undefined ? rating : product.rating;
      product.reviews = reviews !== undefined ? reviews : product.reviews;
      product.bg = bg || product.bg;
      if (isNewProduct !== undefined) product.isNewProduct = isNewProduct;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// DELETE remove product (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      await Product.deleteOne({ _id: product._id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
