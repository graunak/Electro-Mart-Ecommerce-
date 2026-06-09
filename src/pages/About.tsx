import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './About.css';

const About: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="about-page">
        <h1>About Electro Mart</h1>
        <p className="about-intro">
          Electro Mart is India's premier online destination for premium electronic gadgets
          and accessories. We bring you the latest technology at prices that make innovation accessible to everyone.
        </p>

        <div className="about-section">
          <h2>Our Story</h2>
          <p>
            Founded with a vision to democratize access to quality electronics, Electro Mart has grown
            from a small startup to one of India's most trusted electronics marketplaces. We carefully
            curate every product in our catalog, ensuring that our customers receive only the best
            in terms of quality, performance, and value.
          </p>
        </div>

        <div className="about-section">
          <h2>Our Values</h2>
          <div className="about-values">
            <div className="about-value">
              <div className="about-value-icon">🎯</div>
              <h3>Quality First</h3>
              <p>Every product is tested and verified for quality.</p>
            </div>
            <div className="about-value">
              <div className="about-value-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Competitive pricing with regular deals and offers.</p>
            </div>
            <div className="about-value">
              <div className="about-value-icon">🤝</div>
              <h3>Customer Trust</h3>
              <p>Transparent policies and reliable customer support.</p>
            </div>
          </div>
        </div>

        <div className="about-section">
          <h2>Why Choose Us?</h2>
          <p>
            With over 10,000+ satisfied customers, genuine products, fast delivery across India,
            and hassle-free returns, Electro Mart is your go-to destination for all things electronics.
            We offer secure payment options, EMI facilities, and round-the-clock customer support
            to ensure a seamless shopping experience.
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default About;
