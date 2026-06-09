import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './PaymentSuccess.css';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="payment-success-page">
        <div className="payment-success-content">
          <div className="payment-success-icon">✓</div>
          <h1>Payment Successful!</h1>
          <p>
            Thank you for your purchase! Your order has been placed successfully.
            You will receive an order confirmation shortly.
          </p>
          <button className="payment-success-btn" onClick={() => navigate('/products')}>
            Continue Shopping
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PaymentSuccess;
