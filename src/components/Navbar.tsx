import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Search, ShoppingCart, User, LogOut } from 'lucide-react';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { user, isLoggedIn, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ELECTRO<span>MART</span>
      </Link>

      <form className="navbar-search" onSubmit={handleSearch}>
        <Search className="navbar-search-icon" size={18} />
        <input 
          type="text" 
          placeholder="Search for products, brands and more..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>

      <div className="navbar-nav">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
        <Link to="/about">About</Link>
        <Link to="/feedback">Feedback</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/cart" style={{ position: 'relative' }}>
          <ShoppingCart size={18} />
          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </Link>
        {isLoggedIn ? (
          <>
            <Link to="/my-account">
              <User size={18} />
              My Account
            </Link>
            <div className="navbar-user">
              <div className="navbar-user-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span>{user?.name}</span>
            </div>
            <button onClick={handleLogout}>
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <Link to="/login">
            <User size={18} />
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
