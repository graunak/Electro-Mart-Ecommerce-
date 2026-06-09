import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import './Payment.css';

type PaymentMethod = 'upi' | 'card' | 'cod';

// Available coupons
const COUPONS = [
  { code: 'SAVE10', discount: 10, minAmount: 500, description: '10% off above ₹500' },
  { code: 'SAVE20', discount: 20, minAmount: 1000, description: '20% off above ₹1000' },
  { code: 'FLAT50', discount: 50, flat: true, minAmount: 300, description: 'Flat ₹50 off above ₹300' },
  { code: 'NEWUSER', discount: 15, minAmount: 0, description: '15% off for new users' },
];

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<typeof COUPONS[0] | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  
  // Payment form fields
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate price breakdown
  const subtotal = totalPrice;
  const gst = Math.round(subtotal * 0.18); // 18% GST
  const deliveryCharges = subtotal >= 500 ? 0 : 50; // Free delivery above ₹500
  const discount = appliedCoupon && method !== 'cod' 
    ? (appliedCoupon.flat 
        ? appliedCoupon.discount 
        : Math.round(subtotal * (appliedCoupon.discount / 100)))
    : 0;
  const finalTotal = subtotal + gst + deliveryCharges - discount;

  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const coupon = COUPONS.find(c => c.code.toUpperCase() === couponCode.toUpperCase());
    
    if (!coupon) {
      setCouponError('Invalid coupon code');
      return;
    }

    if (subtotal < coupon.minAmount) {
      setCouponError(`Minimum order amount ₹${coupon.minAmount} required for this coupon`);
      return;
    }

    if (method === 'cod') {
      setCouponError('Coupons are not applicable for Cash on Delivery');
      return;
    }

    setAppliedCoupon(coupon);
    setCouponSuccess(`Coupon applied! You save ₹${coupon.flat ? coupon.discount : Math.round(subtotal * (coupon.discount / 100))}`);
    setCouponCode('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
  };

  const handleMethodChange = (newMethod: PaymentMethod) => {
    setMethod(newMethod);
    // Remove coupon if switching to COD
    if (newMethod === 'cod' && appliedCoupon) {
      setAppliedCoupon(null);
      setCouponError('Coupon removed - not valid for COD');
      setCouponSuccess('');
    }
  };

const validatePayment = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!method) {
      newErrors.method = 'Please select a payment method';
    }
    
    if (method === 'upi') {
      // UPI ID validation - format: anything@upi
      const upiRegex = /^[a-zA-Z0-9@._-]+$/;
      if (!upiId.trim()) {
        newErrors.upiId = 'UPI ID is required';
      } else if (!upiId.includes('@')) {
        newErrors.upiId = 'UPI ID must contain @ (e.g., name@upi)';
      } else if (!upiRegex.test(upiId)) {
        newErrors.upiId = 'Invalid UPI ID format';
      }
    }
    
    if (method === 'card') {
      // Card holder name validation
      if (!cardName.trim()) {
        newErrors.cardName = 'Card holder name is required';
      } else if (cardName.trim().length < 2) {
        newErrors.cardName = 'Please enter valid name';
      }
      
      // Card number validation - 16 digits (with or without spaces)
      const cardDigits = cardNumber.replace(/\s/g, '');
      if (!cardNumber.trim()) {
        newErrors.cardNumber = 'Card number is required';
      } else if (!/^\d{16}$/.test(cardDigits)) {
        newErrors.cardNumber = 'Card number must be 16 digits';
      }
      
      // Expiry date validation - MM/YY format
      if (!expiry.trim()) {
        newErrors.expiry = 'Expiry date is required';
      } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        newErrors.expiry = 'Enter valid format (MM/YY)';
      } else {
        // Check if card is not expired
        const [month, year] = expiry.split('/').map(Number);
        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;
        if (year < currentYear || (year === currentYear && month < currentMonth)) {
          newErrors.expiry = 'Card has expired';
        }
      }
      
      // CVV validation - 3 or 4 digits
      if (!cvv.trim()) {
        newErrors.cvv = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(cvv)) {
        newErrors.cvv = 'CVV must be 3 or 4 digits';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePay = async () => {
    if (!validatePayment()) {
      return;
    }

    try {
      // Get cart items from cart context (not localStorage)
      const cartItems = items.map((item: any) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      }));
      
      // Validate items exist
      if (!cartItems || cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
      }
      
      // Get shipping address from sessionStorage
      const savedAddress = sessionStorage.getItem('checkoutAddress');
      const shippingAddress = savedAddress ? JSON.parse(savedAddress) : {};
      
      // Prepare order data
      const orderData = {
        items: cartItems,
        shippingAddress: {
          name: shippingAddress.name || '',
          phone: shippingAddress.phone || '',
          address: shippingAddress.address || '',
          city: shippingAddress.city || '',
          state: '',
          pincode: shippingAddress.pincode || ''
        },
        total: finalTotal,
        paymentMethod: method,
        paymentStatus: method === 'cod' ? 'pending' : 'paid',
        status: method === 'cod' ? 'pending' : 'confirmed'
      };

      // Save order to MongoDB
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        if (user && shippingAddress.name && shippingAddress.phone && shippingAddress.address) {
          const userAddresses = user.addresses || [];
          const newAddress = {
            name: shippingAddress.name,
            phone: shippingAddress.phone,
            address: shippingAddress.address,
            city: shippingAddress.city,
            state: shippingAddress.state || '',
            pincode: shippingAddress.pincode
          };

          const addressExists = userAddresses.some((addr) =>
            addr.name === newAddress.name &&
            addr.phone === newAddress.phone &&
            addr.address === newAddress.address &&
            addr.city === newAddress.city &&
            addr.pincode === newAddress.pincode
          );

          if (!addressExists) {
            try {
              const token = localStorage.getItem('token');
              const updateResponse = await fetch(`http://localhost:3000/api/users/${user.id}`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token && { 'Authorization': `Bearer ${token}` })
                },
                body: JSON.stringify({ addresses: [...userAddresses, newAddress] })
              });

              if (updateResponse.ok) {
                await refreshUser();
              }
            } catch (error) {
              console.error('Failed to save shipping address to profile:', error);
            }
          }
        }

        clearCart();
        sessionStorage.removeItem('checkoutAddress');
        navigate('/payment-success');
      } else {
        const errorData = await response.json();
        console.error('Failed to create order:', errorData);
        alert('Failed to create order: ' + (errorData.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Error creating order. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
      <div className="payment-page">
        <h1>Payment</h1>
        
        {/* Coupon Section */}
        <div className="payment-coupon-section">
          <h3>Have a coupon code?</h3>
          <div className="payment-coupon-input">
            <input 
              type="text" 
              placeholder="Enter coupon code" 
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              disabled={method === 'cod'}
            />
            <button 
              onClick={handleApplyCoupon}
              disabled={method === 'cod'}
              className={method === 'cod' ? 'disabled' : ''}
            >
              Apply
            </button>
          </div>
          {couponError && <p className="coupon-error">{couponError}</p>}
          {couponSuccess && <p className="coupon-success">{couponSuccess}</p>}
          
          {/* Applied Coupon Display */}
          {appliedCoupon && (
            <div className="applied-coupon">
              <span>🎉 {appliedCoupon.code} - {appliedCoupon.description}</span>
              <button onClick={handleRemoveCoupon} className="remove-coupon">✕</button>
            </div>
          )}
        </div>

        {/* Available Coupons */}
        <div className="available-coupons">
          <h4>Available Offers</h4>
          <div className="coupons-list">
            {COUPONS.map((coupon) => (
              <div 
                key={coupon.code} 
                className="coupon-card"
                onClick={() => {
                  if (method !== 'cod') {
                    setCouponCode(coupon.code);
                    setCouponError('');
                  }
                }}
                style={{ opacity: method === 'cod' ? 0.5 : 1 }}
              >
                <span className="coupon-code">{coupon.code}</span>
                <span className="coupon-desc">{coupon.description}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="payment-total">Amount to pay: <span>₹{finalTotal.toLocaleString()}</span></p>

        <div className="payment-options">
          <label className={`payment-option ${method === 'upi' ? 'selected' : ''}`}>
            <input type="radio" name="payment" checked={method === 'upi'} onChange={() => handleMethodChange('upi')} />
            UPI Payment
          </label>
          <label className={`payment-option ${method === 'card' ? 'selected' : ''}`}>
            <input type="radio" name="payment" checked={method === 'card'} onChange={() => handleMethodChange('card')} />
            Credit / Debit Card
          </label>
          <label className={`payment-option ${method === 'cod' ? 'selected' : ''}`}>
            <input type="radio" name="payment" checked={method === 'cod'} onChange={() => handleMethodChange('cod')} />
            Cash on Delivery
          </label>
        </div>

{!method && (
          <div className="payment-fields">
            <p className="select-payment-msg">Please select a payment method to continue</p>
          </div>
        )}

        {method === 'upi' && (
          <div className="payment-fields">
            <div className="payment-field">
              <label>UPI ID <span className="required">*</span></label>
              <input 
                type="text" 
                placeholder="yourname@upi" 
                value={upiId}
                onChange={(e) => {
                  setUpiId(e.target.value);
                  if (errors.upiId) setErrors({ ...errors, upiId: '' });
                }}
              />
              {errors.upiId && <span className="field-error">{errors.upiId}</span>}
            </div>
          </div>
        )}

        {method === 'card' && (
          <div className="payment-fields">
            <div className="payment-field">
              <label>Card Holder Name <span className="required">*</span></label>
              <input 
                type="text" 
                placeholder="Name on card" 
                value={cardName}
                onChange={(e) => {
                  setCardName(e.target.value);
                  if (errors.cardName) setErrors({ ...errors, cardName: '' });
                }}
              />
              {errors.cardName && <span className="field-error">{errors.cardName}</span>}
            </div>
            <div className="payment-field">
              <label>Card Number <span className="required">*</span></label>
              <input 
                type="text" 
                placeholder="1234 5678 9012 3456" 
                maxLength={19}
                value={cardNumber}
                onChange={(e) => {
                  // Only allow numbers and spaces
                  const value = e.target.value.replace(/[^\d ]/g, '');
                  setCardNumber(value);
                  if (errors.cardNumber) setErrors({ ...errors, cardNumber: '' });
                }}
              />
              {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
            </div>
            <div className="payment-card-row">
              <div className="payment-field">
                <label>Expiry Date <span className="required">*</span></label>
                <input 
                  type="text" 
                  placeholder="MM/YY" 
                  maxLength={5}
                  value={expiry}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^\d]/g, '');
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + '/' + value.slice(2);
                    }
                    setExpiry(value);
                    if (errors.expiry) setErrors({ ...errors, expiry: '' });
                  }}
                />
                {errors.expiry && <span className="field-error">{errors.expiry}</span>}
              </div>
              <div className="payment-field">
                <label>CVV <span className="required">*</span></label>
                <input 
                  type="password" 
                  placeholder="•••" 
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^\d]/g, '');
                    setCvv(value);
                    if (errors.cvv) setErrors({ ...errors, cvv: '' });
                  }}
                />
                {errors.cvv && <span className="field-error">{errors.cvv}</span>}
              </div>
            </div>
          </div>
        )}

        {method === 'cod' && (
          <div className="payment-cod-msg">
            <strong>Cash on Delivery Selected</strong>
            Pay ₹{finalTotal.toLocaleString()} when your order is delivered to your doorstep.
            <p className="cod-note">Note: Coupons are not applicable for COD orders</p>
          </div>
        )}

        {/* Price Breakdown */}
        {method && (
          <div className="price-breakdown">
            <h3>Price Details</h3>
            <div className="price-row">
              <span>Subtotal ({method === 'cod' ? 'COD' : 'Online'})</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="price-row">
              <span>GST (18%)</span>
              <span>₹{gst.toLocaleString()}</span>
            </div>
            <div className="price-row">
              <span>Delivery Charges</span>
              <span>{deliveryCharges === 0 ? <span className="free">FREE</span> : `₹${deliveryCharges}`}</span>
            </div>
            {discount > 0 && (
              <div className="price-row discount">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span>-₹{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="price-row total">
              <span>Total</span>
              <span>₹{finalTotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="price-savings">
                <span>You Save:</span>
                <span>₹{(subtotal + gst + deliveryCharges - finalTotal).toLocaleString()}</span>
              </div>
            )}
          </div>
)}

        {method && (
          <button 
            className="payment-btn" 
            onClick={handlePay}
            disabled={!method}
          >
            {method === 'cod' ? 'Place Order' : `Pay ₹${finalTotal.toLocaleString()}`}
          </button>
        )}
        
        {!method && (
          <button className="payment-btn disabled" disabled>
            Select Payment Method
          </button>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Payment;
