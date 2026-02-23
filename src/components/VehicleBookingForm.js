import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { rentalAPI } from '../services/api';

const VehicleBookingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const vehicle = location.state?.vehicle;

  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    customerPhone: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    setUser(currentUser);

    // Set default dates (today and 7 days from now)
    const today = new Date();
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    setFormData(prev => ({
      ...prev,
      startDate: today.toISOString().split('T')[0],
      endDate: nextWeek.toISOString().split('T')[0],
      customerPhone: currentUser?.phone || ''
    }));

    // Redirect if no vehicle selected
    if (!vehicle) {
      navigate('/profile');
    }
  }, [vehicle, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateTotalPrice = () => {
    if (!formData.startDate || !formData.endDate || !vehicle) return 0;

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    return days > 0 ? days * vehicle.rentalPrice : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('Please login to book a vehicle.');
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      setError('Please select both start and end dates.');
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);

    if (start >= end) {
      setError('End date must be after start date.');
      return;
    }

    if (start < new Date().setHours(0, 0, 0, 0)) {
      setError('Start date cannot be in the past.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      const totalPrice = days * vehicle.rentalPrice;

      const rentalRequest = {
        vehicleId: vehicle.id,
        customerName: user.name || user.email.split('@')[0],
        customerEmail: user.email,
        customerPhone: formData.customerPhone || '+1234567890',
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        totalPrice: totalPrice,
        status: 'PENDING',
        additionalNotes: formData.additionalNotes
      };

      await rentalAPI.createRental(rentalRequest);

      setSuccess('Booking request submitted successfully! The administrator will review your request.');

      // Redirect to profile after 3 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 3000);

    } catch (err) {
      console.error('Booking error:', err);
      setError('Failed to submit booking request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!vehicle) {
    return (
      <div className="booking-form-container">
        <div className="error-message">No vehicle selected. Redirecting...</div>
      </div>
    );
  }

  const totalPrice = calculateTotalPrice();
  const days = formData.startDate && formData.endDate ?
    Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="booking-form-container">
      <div className="booking-header">
        <h2>🚗 Book Vehicle</h2>
        <button
          onClick={() => navigate('/profile')}
          className="back-button secondary"
        >
          ← Back to Profile
        </button>
      </div>

      <div className="vehicle-summary-card">
        <h3>Vehicle Details</h3>
        <div className="vehicle-summary">
          <div className="summary-row">
            <span className="summary-label">Vehicle:</span>
            <span className="summary-value">{vehicle.name}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Type:</span>
            <span className="summary-value">{vehicle.type}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Brand:</span>
            <span className="summary-value">{vehicle.brand}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Daily Rate:</span>
            <span className="summary-value">${vehicle.rentalPrice}/day</span>
          </div>
          {vehicle.description && (
            <div className="summary-row">
              <span className="summary-label">Description:</span>
              <span className="summary-value">{vehicle.description}</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="booking-form">
        <h3>📅 Booking Details</h3>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date:</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleInputChange}
              required
              min={new Date().toISOString().split('T')[0]}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>End Date:</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleInputChange}
              required
              min={formData.startDate || new Date().toISOString().split('T')[0]}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Phone Number:</label>
          <input
            type="tel"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleInputChange}
            placeholder="Enter your phone number"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Additional Notes (Optional):</label>
          <textarea
            name="additionalNotes"
            value={formData.additionalNotes}
            onChange={handleInputChange}
            rows="3"
            placeholder="Any special requests or notes..."
            className="form-textarea"
          />
        </div>

        {days > 0 && (
          <div className="booking-summary">
            <h4>📊 Booking Summary</h4>
            <div className="summary-row">
              <span className="summary-label">Duration:</span>
              <span className="summary-value">{days} day{days > 1 ? 's' : ''}</span>
            </div>
            <div className="summary-row">
              <span className="summary-label">Daily Rate:</span>
              <span className="summary-value">${vehicle.rentalPrice}</span>
            </div>
            <div className="summary-row total-row">
              <span className="summary-label">Total Price:</span>
              <span className="summary-value">${totalPrice.toFixed(2)}</span>
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-buttons">
          <button
            type="submit"
            className="submit-button primary"
            disabled={loading}
          >
            {loading ? 'Submitting...' : '📝 Submit Booking Request'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="cancel-button secondary"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default VehicleBookingForm;
