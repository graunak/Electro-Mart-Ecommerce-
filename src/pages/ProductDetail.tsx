import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import './ProductDetail.css';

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

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`${API_URL}/products/${id}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ textAlign: 'center', padding: 80 }}>
          <p>Loading...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div style={{ textAlign: 'center', padding: 80 }}>
          <h1>Product not found</h1>
          <button
            onClick={() => navigate('/products')}
            style={{
              marginTop: 16,
              padding: '12px 32px',
              background: '#000',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 14
            }}
          >
            Back to Products
          </button>
        </div>
        <Footer />
      </>
    );
  }

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    addToCart(product.id, product.name, product.price, product.image);
  };

  return (
    <>
      <Navbar />

      <div className="product-detail">
        <div className="product-gallery">

          <div className="product-thumbnails">
            {product.images && product.images.length > 0
              ? product.images.map((img: string, i: number) => (
                  <div
                    key={i}
                    className={`product-thumbnail ${
                      activeImage === i ? 'active' : ''
                    }`}
                    onClick={() => setActiveImage(i)}
                    onMouseEnter={() => setActiveImage(i)}
                  >
                    <img src={img} alt={`${product.name} view ${i + 1}`} />
                  </div>
                ))
              : (
                <div className="product-thumbnail active">
                  <img src={product.image} alt={product.name} />
                </div>
              )}
          </div>

          <div className="product-main-image">
            <img
              src={
                product.images &&
                product.images.length > 0 &&
                product.images[activeImage]
                  ? product.images[activeImage]
                  : product.image
              }
              alt={product.name}
            />
          </div>

        </div>

        <div className="product-info">
          <h1>{product.name}</h1>

          <div className="product-info-rating">
            <span className="product-info-rating-badge">
              {product.rating} ★
            </span>
            <span className="product-info-rating-count">
              {product.ratingCount?.toLocaleString()} Ratings
            </span>
          </div>

          <div className="product-info-price">
            <span className="product-info-price-current">
              ₹{product.price.toLocaleString()}
            </span>
            <span className="product-info-price-original">
              ₹{product.originalPrice.toLocaleString()}
            </span>
            <span className="product-info-price-discount">
              {discount}% off
            </span>
          </div>

          <p className="product-info-tax">inclusive of all taxes</p>

          <p className="product-info-desc">
            {product.description}
          </p>

          <button className="product-add-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>

          <ul className="product-features-list">
            <li>✓ Free Delivery</li>
            <li>✓ 7 Day Replacement</li>
            <li>✓ 1 Year Warranty</li>
            <li>✓ Cash on Delivery Available</li>
          </ul>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ProductDetail;