import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import './Cart.css';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity, totalPrice, loading } = useCart();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (!isLoggedIn && !loading) {
      navigate('/login');
    }
  }, [isLoggedIn, loading, navigate]);

  if (loading || !isLoggedIn) {
    return null;
  }

  return (
    <>
      <Navbar />
      <div className="cart-page">
        <h1>Shopping Cart</h1>
        {items.length === 0 ? (
          <div className="cart-empty">
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <button className="cart-empty-btn" onClick={() => navigate('/products')}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {items.map(item => (
                <div key={item.productId} className="cart-item">
                  <div className="cart-item-image" onClick={() => navigate(`/product/${item.productId}`)}>
                    <img src={item.image || '/placeholder.svg'} alt={item.name} />
                  </div>
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
                    <div className="cart-item-controls">
                      <button className="cart-qty-btn" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                      <span className="cart-qty">{item.quantity}</span>
                      <button className="cart-qty-btn" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                      <button className="cart-item-remove" onClick={() => removeFromCart(item.productId)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <h2>Price Details</h2>
              <div className="cart-summary-row">
                <span>Price ({items.length} items)</span>
                <span>₹{totalPrice.toLocaleString()}</span>
              </div>
              <div className="cart-summary-row">
                <span>Delivery</span>
                <span style={{ color: '#060' }}>Free</span>
              </div>
              <div className="cart-summary-total">
                <span>Total Amount</span>
                <span>₹{totalPrice.toLocaleString()}</span>
              </div>
              <button className="cart-checkout-btn" onClick={() => navigate('/checkout')}>
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Cart;
