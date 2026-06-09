import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './Feedback.css';

const Feedback: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: '',
    feedback: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/api/feedbacks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        console.error('Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="feedback-page">
        <h1>Feedback</h1>
        <p>We'd love to hear from you. Help us improve your experience.</p>

        {submitted ? (
          <div className="feedback-success">
            <h2>Thank you for your feedback! 🎉</h2>
            <p>We appreciate your time and will use your input to improve.</p>
          </div>
        ) : (
          <form className="feedback-form" onSubmit={handleSubmit}>
            <div className="feedback-field">
              <label>Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name" 
                required 
              />
            </div>
            <div className="feedback-field">
              <label>Email</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com" 
                required 
              />
            </div>
            <div className="feedback-field">
              <label>Rating</label>
              <select 
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                defaultValue="" 
                required
              >
                <option value="" disabled>Select a rating</option>
                <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                <option value="4">⭐⭐⭐⭐ Good</option>
                <option value="3">⭐⭐⭐ Average</option>
                <option value="2">⭐⭐ Below Average</option>
                <option value="1">⭐ Poor</option>
              </select>
            </div>
            <div className="feedback-field">
              <label>Your Feedback</label>
              <textarea 
                name="feedback"
                value={formData.feedback}
                onChange={handleChange}
                rows={5} 
                placeholder="Tell us what you think..." 
                required 
              />
            </div>
            <button type="submit" className="feedback-btn">Submit Feedback</button>
          </form>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Feedback;
