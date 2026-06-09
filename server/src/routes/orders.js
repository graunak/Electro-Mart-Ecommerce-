import express from 'express';
import Order from '../models/Order.js';

const router = express.Router();

// Get all orders (admin)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error getting orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's orders
router.get('/my-orders', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const jwt = await import('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'electro-mart-secret-key-2024';
    const decoded = jwt.default.verify(token, JWT_SECRET);
    
    const orders = await Order.find({ userId: decoded.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error getting user orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error getting order:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, total, status, paymentStatus } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Items are required' });
    }

    const token = req.headers.authorization?.split(' ')[1];
    let userId = 'guest';
    
    if (token) {
      const jwt = await import('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'electro-mart-secret-key-2024';
      try {
        const decoded = jwt.default.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (e) {
        // Guest order
      }
    }

    // Determine payment status and order status based on payment method
    // COD: payment pending, order pending
    // UPI/Card: payment already made, order confirmed
    const isCOD = paymentMethod === 'cod';
    
    const newOrder = new Order({
      userId,
      items,
      shippingAddress: shippingAddress || {},
      paymentMethod: paymentMethod || 'cod',
      total: Number(total),
      status: status || (isCOD ? 'pending' : 'confirmed'),
      paymentStatus: paymentStatus || (isCOD ? 'pending' : 'paid')
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (admin)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status || order.status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update payment status
router.put('/:id/payment', async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus || order.paymentStatus;
    if (paymentStatus === 'paid') {
      order.status = 'confirmed';
    }
    
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel order (user)
router.put('/:id/cancel', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const jwt = await import('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'electro-mart-secret-key-2024';
    const decoded = jwt.default.verify(token, JWT_SECRET);
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order belongs to the user
    if (order.userId !== decoded.id) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    // Check if order can be cancelled (only pending or confirmed orders)
    if (order.status !== 'pending' && order.status !== 'confirmed') {
      return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    order.paymentStatus = 'refunded';
    
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
