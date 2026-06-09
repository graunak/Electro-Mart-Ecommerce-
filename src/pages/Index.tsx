import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import './Home.css';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  ratingCount: number;
  description: string;
  image: string;
  images: string[];
}

const API_URL = 'http://localhost:3000/api';

const Index: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const categories = [
    { icon: '🎧', name: 'Audio' },
    { icon: '⌚', name: 'Wearables' },
    { icon: '🔌', name: 'Accessories' },
    { icon: '⌨️', name: 'Peripherals' },
  ];

  return (
    <>
      <Navbar />
      <section className="home-hero">
        <h1>Premium Electronics,<br />Unbeatable Prices</h1>
        <p>Discover cutting-edge gadgets and accessories curated for the modern tech enthusiast.</p>
        <button className="home-hero-btn" onClick={() => navigate('/products')}>
          Shop Now →
        </button>
      </section>

      <section className="home-categories">
        <h2>Shop by Category</h2>
        <div className="home-categories-grid">
          {categories.map(cat => (
            <div key={cat.name} className="home-category-card" onClick={() => navigate('/products')}>
              <div className="home-category-icon">{cat.icon}</div>
              <div className="home-category-name">{cat.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-products">
        <h2>Featured Products</h2>
        <div className="home-products-grid">
          {products.slice(0, 4).map((product: Product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="home-features">
        <div className="home-features-grid">
          <div className="home-feature">
            <div className="home-feature-icon">🚚</div>
            <h3>Free Shipping</h3>
            <p>On orders above ₹999</p>
          </div>
          <div className="home-feature">
            <div className="home-feature-icon">🔄</div>
            <h3>Easy Returns</h3>
            <p>7-day return policy</p>
          </div>
          <div className="home-feature">
            <div className="home-feature-icon">🛡️</div>
            <h3>Warranty</h3>
            <p>1 year manufacturer warranty</p>
          </div>
          <div className="home-feature">
            <div className="home-feature-icon">💳</div>
            <h3>Secure Payment</h3>
            <p>100% secure checkout</p>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Index;
