import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import './ProductCard.css';

interface Product {
  id: string | number;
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

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isLoggedIn } = useAuth();
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    await addToCart(
      String(product.id),
      product.name,
      product.price,
      product.image
    );
  };

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    // Add to cart first
    await addToCart(
      String(product.id),
      product.name,
      product.price,
      product.image
    );
    // Navigate to checkout directly
    navigate('/checkout');
  };

  return (
    <div className="product-card" onClick={() => navigate(`/product/${product.id}`)}>
      <div className="product-card-image">
        <img src={product.image} alt={product.name} />
      </div>
      <div className="product-card-info">
        <div className="product-card-name">{product.name}</div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
          <span className="product-card-rating">
            {product.rating} <span className="product-card-rating-star">★</span>
          </span>
          <span className="product-card-rating-count">({product.ratingCount.toLocaleString()})</span>
        </div>
        <div className="product-card-price">
          <span className="product-card-price-current">₹{product.price.toLocaleString()}</span>
          <span className="product-card-price-original">₹{product.originalPrice.toLocaleString()}</span>
          <span className="product-card-price-discount">{discount}% off</span>
        </div>
        <div className="product-card-buttons">
          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>
          <button className="buy-now-btn" onClick={handleBuyNow}>
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
