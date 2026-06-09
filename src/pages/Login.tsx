import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import './Login.css';

const Login: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isOTPVerification, setIsOTPVerification] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const validatePhone = (phone: string): boolean => {
    return /^\d{10}$/.test(phone);
  };

  const validateOTP = (otp: string): boolean => {
    return /^\d{6}$/.test(otp);
  };

  // ================= SEND OTP =================
  const handleSendOTP = async () => {
    if (!phone) {
      setError('Please enter your phone number');
      return;
    }

    if (!validatePhone(phone)) {
      setError('Phone number must be exactly 10 digits');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:3000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });

      const data = await response.json();

      if (response.ok) {
        setIsOTPVerification(true);
        alert('OTP sent successfully!');
      } else {
        setError(data.message || 'Failed to send OTP');
      }
    } catch {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ================= VERIFY OTP =================
  const handleVerifyOTP = async () => {
    if (!validateOTP(otp)) {
      setError('OTP must be exactly 6 digits');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:3000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp })
      });

      const data = await response.json();

      if (response.ok) {
        const signupSuccess = await signup(name, email, password, phone);

        if (signupSuccess) {
          navigate('/');
        } else {
          setError('Registration failed');
        }
      } else {
        setError(data.message || 'Invalid OTP');
      }
    } catch {
      setError('Server error');
    } finally {
      setLoading(false);
    }
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // OTP step
    if (isOTPVerification) {
      await handleVerifyOTP();
      return;
    }

    // SIGN UP FLOW
    if (isSignUp) {
      if (!name || !email || !password || !phone) {
        setError('All fields are required');
        return;
      }

      if (!email.includes('@')) {
        setError('Please enter a valid email');
        return;
      }

      if (!validatePhone(phone)) {
        setError('Phone must be 10 digits');
        return;
      }

      await handleSendOTP();
      return;
    }

    // SIGN IN FLOW
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    try {
      setLoading(true);

      const result = await login(email, password);

      if (result.success) {
        if (result.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setError('Invalid credentials');
      }
    } catch {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-brand">
          ELECTRO<span>MART</span>
        </div>
        <p className="login-subtitle">Premium Electronics Store</p>

        {/* Tabs */}
        <div className="login-tabs">
          <button
            className={`login-tab ${!isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(false);
              setIsOTPVerification(false);
              setError('');
            }}
          >
            Sign In
          </button>

          <button
            className={`login-tab ${isSignUp ? 'active' : ''}`}
            onClick={() => {
              setIsSignUp(true);
              setIsOTPVerification(false);
              setError('');
            }}
          >
            Sign Up
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          
          {/* SIGN UP - NAME */}
          {isSignUp && !isOTPVerification && (
            <div className="login-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {/* EMAIL / USERNAME - BOTH LOGIN & SIGNUP */}
          {!isOTPVerification && (
            <div className="login-field">
              <label>Email or Username</label>
              <input
                type="text"
                placeholder="Enter your email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          {/* SIGN UP - PHONE */}
          {isSignUp && !isOTPVerification && (
            <div className="login-field">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="Enter 10-digit phone number"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                maxLength={10}
              />
            </div>
          )}

          {/* PASSWORD (NOT IN OTP STEP) */}
          {!isOTPVerification && (
            <div className="login-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          )}

          {/* OTP FIELD */}
          {isOTPVerification && (
            <div className="login-field">
              <label>Enter OTP</label>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                maxLength={6}
              />
              <small style={{ fontSize: '12px', color: '#666' }}>
              
              </small>
            </div>
          )}

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isOTPVerification
              ? 'Verify OTP & Register'
              : isSignUp
              ? 'Send OTP'
              : 'Sign In'}
          </button>

          {isOTPVerification && (
            <button
              type="button"
              className="login-btn"
              style={{ marginTop: '10px', background: '#666' }}
              onClick={() => setIsOTPVerification(false)}
            >
              Go Back
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
