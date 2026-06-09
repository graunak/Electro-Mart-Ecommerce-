import express from 'express';
import Product from '../models/Product.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Error getting products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    let product;
    
    // Check if it's a valid MongoDB ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    } else {
      // Fallback: search by string id field (for legacy data)
      product = await Product.findOne({ id: id });
    }
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error getting product:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create product (admin only)
router.post('/', async (req, res) => {
  try {
    const { name, category, price, originalPrice, description, image, images, rating, ratingCount } = req.body;
    
    if (!name || !category || !price) {
      return res.status(400).json({ message: 'Name, category and price are required' });
    }

    const newProduct = new Product({
      id: uuidv4(),
      name,
      category,
      price: Number(price),
      originalPrice: Number(originalPrice) || Number(price),
      rating: Number(rating) || 4.0,
      ratingCount: Number(ratingCount) || 0,
      description: description || '',
      image: image || '/Images/Smart-Watch.jpg',
      images: images && images.length > 0 ? images : (image ? [image] : ['/Images/Smart-Watch.jpg'])
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Update product (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, originalPrice, description, image, images, rating, ratingCount } = req.body;

    let product;
    
    // Check if it's a valid MongoDB ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    } else {
      product = await Product.findOne({ id: id });
    }
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.name = name || product.name;
    product.category = category || product.category;
    product.price = Number(price) || product.price;
    product.originalPrice = Number(originalPrice) || product.originalPrice;
    product.description = description || product.description;
    product.image = image || product.image;
    product.images = images && images.length > 0 ? images : (image ? [image] : product.images);
    product.rating = Number(rating) || product.rating;
    product.ratingCount = Number(ratingCount) || product.ratingCount;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Delete product (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    let product;
    
    // Check if it's a valid MongoDB ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findByIdAndDelete(id);
    } else {
      product = await Product.findOneAndDelete({ id: id });
    }
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
