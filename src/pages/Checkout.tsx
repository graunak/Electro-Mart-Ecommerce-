import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import './Checkout.css';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, totalPrice, loading: cartLoading } = useCart();
  const { isLoggedIn } = useAuth();
  const [address, setAddress] = useState({ name: '', phone: '', address: '', city: '', pincode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoggedIn && !cartLoading) {
      navigate('/login');
    }
  }, [isLoggedIn, cartLoading, navigate]);

  useEffect(() => {
    if (!cartLoading && items.length === 0) {
      navigate('/cart');
    }
  }, [cartLoading, items.length, navigate]);

  if (cartLoading || !isLoggedIn || items.length === 0) {
    return null;
  }

const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Name validation
    if (!address.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (address.name.trim().length < 2) {
      newErrors.name = 'Please enter a valid name';
    }
    
    // Phone validation - Indian phone number (10 digits)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!address.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(address.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Enter a valid 10-digit mobile number';
    }
    
    // Address validation
    if (!address.address.trim()) {
      newErrors.address = 'Address is required';
    } else if (address.address.trim().length < 10) {
      newErrors.address = 'Please enter a complete address';
    }
    
    // City validation
    if (!address.city.trim()) {
      newErrors.city = 'City is required';
    } else if (address.city.trim().length < 2) {
      newErrors.city = 'Please enter a valid city name';
    }
    
    // Pincode validation - Indian pincode (6 digits)
    const pincodeRegex = /^[1-9]\d{5}$/;
    if (!address.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!pincodeRegex.test(address.pincode.replace(/\s/g, ''))) {
      newErrors.pincode = 'Enter a valid 6-digit pincode';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Store address in sessionStorage for payment page
    sessionStorage.setItem('checkoutAddress', JSON.stringify(address));
    navigate('/payment');
  };

  return (
    <>
      <Navbar />
      <div className="checkout-page">
        <h1>Checkout</h1>

        <div className="checkout-section">
          <h2>Delivery Address</h2>
          <form className="checkout-form" onSubmit={handleProceed}>
<div className="checkout-field">
              <label>Full Name <span className="required">*</span></label>
              <input 
                type="text" 
                value={address.name} 
                onChange={e => {
                  setAddress({ ...address, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div className="checkout-field">
              <label>Phone Number <span className="required">*</span></label>
              <input 
                type="tel" 
                value={address.phone} 
                onChange={e => {
                  const value = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
                  setAddress({ ...address, phone: value });
                  if (errors.phone) setErrors({ ...errors, phone: '' });
                }}
                placeholder="10-digit mobile number"
                className={errors.phone ? 'error' : ''}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="checkout-field full">
              <label>Address <span className="required">*</span></label>
              <textarea 
                rows={3} 
                value={address.address} 
                onChange={e => {
                  setAddress({ ...address, address: e.target.value });
                  if (errors.address) setErrors({ ...errors, address: '' });
                }}
                className={errors.address ? 'error' : ''}
              />
              {errors.address && <span className="field-error">{errors.address}</span>}
            </div>
            <div className="checkout-field">
              <label>City <span className="required">*</span></label>
              <input 
                type="text" 
                value={address.city} 
                onChange={e => {
                  setAddress({ ...address, city: e.target.value });
                  if (errors.city) setErrors({ ...errors, city: '' });
                }}
                className={errors.city ? 'error' : ''}
              />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </div>
            <div className="checkout-field">
              <label>Pincode <span className="required">*</span></label>
              <input 
                type="text" 
                value={address.pincode} 
                onChange={e => {
                  const value = e.target.value.replace(/[^\d]/g, '').slice(0, 6);
                  setAddress({ ...address, pincode: value });
                  if (errors.pincode) setErrors({ ...errors, pincode: '' });
                }}
                placeholder="6-digit pincode"
                className={errors.pincode ? 'error' : ''}
              />
              {errors.pincode && <span className="field-error">{errors.pincode}</span>}
            </div>
          </form>
        </div>

        <div className="checkout-section">
          <h2>Order Summary</h2>
          <div className="checkout-items">
            {items.map(item => (
              <div key={item.productId} className="checkout-item">
                <div>
                  <div className="checkout-item-name">{item.name}</div>
                  <div className="checkout-item-qty">Qty: {item.quantity}</div>
                </div>
                <div className="checkout-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
              </div>
            ))}
          </div>
          <div className="checkout-total">
            <span>Total</span>
            <span>₹{totalPrice.toLocaleString()}</span>
          </div>
        </div>

        <button className="checkout-btn" onClick={handleProceed}>
          Proceed to Payment
        </button>
      </div>
      <Footer />
    </>
  );
};

export default Checkout;
