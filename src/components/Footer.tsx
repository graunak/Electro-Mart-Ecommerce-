import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Electro Mart</h3>
          <p>Your trusted destination for premium electronics at unbeatable prices.</p>
        </div>
        <div className="footer-section">
          <h3>Quick Links</h3>
          <Link to="/products">Products</Link>
          <Link to="/about">About Us</Link>
          <Link to="/feedback">Feedback</Link>
        </div>
        <div className="footer-section">
          <h3>Customer Service</h3>
          <a href="#">Help Center</a>
          <a href="#">Shipping Info</a>
          <a href="#">Returns</a>
        </div>
        <div className="footer-section">
          <h3>Contact</h3>
          <p>support@electromart.in</p>
          <p>+91 98765 43210</p>
          <p>Mumbai, India</p>
        </div>
      </div>
      <div className="footer-bottom">
        © 2026 Electro Mart. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
