import React, { useState, useEffect, useCallback } from 'react';
import { vehicleAPI, rentalAPI } from '../services/api';
import './UserDashboard.css';

const UserDashboard = () => {
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(null);
  const [error, setError] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    vehicleId: null,
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    startDate: '',
    endDate: ''
  });
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');

  const fetchAvailableVehicles = useCallback(async () => {
    try {
      const vehicles = await vehicleAPI.getAllVehicles();
      const available = vehicles.filter(vehicle => vehicle.status === 'AVAILABLE');
      setAvailableVehicles(available);
      setError(null);
    } catch (err) {
      setError('Failed to load available vehicles.');
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailableVehicles();
  }, [fetchAvailableVehicles]);

  const handleBookVehicle = (vehicle) => {
    setBookingForm({
      vehicleId: vehicle.id,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      startDate: '',
      endDate: ''
    });
    setShowBookingForm(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingLoading(bookingForm.vehicleId);

    try {
      const startDate = new Date(bookingForm.startDate);
      const endDate = new Date(bookingForm.endDate);

      if (endDate <= startDate) {
        setError('End date must be after start date.');
        return;
      }

      // Calculate total price based on vehicle's rental price
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      const vehicle = availableVehicles.find(v => v.id === bookingForm.vehicleId);
      const totalPrice = days * (vehicle?.rentalPrice || 50);

      const rentalData = {
        vehicleId: bookingForm.vehicleId,
        customerName: bookingForm.customerName,
        customerEmail: bookingForm.customerEmail,
        customerPhone: bookingForm.customerPhone,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalPrice: totalPrice,
        status: 'PENDING'
      };

      await rentalAPI.createRental(rentalData);

      // Refresh available vehicles
      await fetchAvailableVehicles();

      // Reset form
      setShowBookingForm(false);
      setBookingForm({
        vehicleId: null,
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        startDate: '',
        endDate: ''
      });

      setBookingSuccess(true);
      setBookingMessage('Booking request sent successfully! Waiting for admin approval.');
    } catch (err) {
      console.error('Booking error:', err);
      setError(err.response?.data?.error || 'Failed to book vehicle.');
    } finally {
      setBookingLoading(null);
    }
  };

  const handleCancelBooking = () => {
    setShowBookingForm(false);
    setBookingForm({
      vehicleId: null,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      startDate: '',
      endDate: ''
    });
  };

  if (loading) {
    return <div className="user-dashboard-loading">Loading available vehicles...</div>;
  }

  return (
    <div className="user-dashboard">
      <div className="user-dashboard-header">
        <h1 className="user-dashboard-title">Vehicle Rental Dashboard</h1>
        <p className="user-dashboard-subtitle">Browse and book available vehicles</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {bookingSuccess && (
        <div className="success-message">
          {bookingMessage}
        </div>
      )}

      <div className="vehicles-section">
        <h2 className="section-title">Available Vehicles</h2>

        {availableVehicles.length === 0 ? (
          <div className="no-vehicles-message">
            <p>No vehicles are currently available for rental.</p>
          </div>
        ) : (
          <div className="vehicles-grid">
            {availableVehicles.map(vehicle => (
              <div key={vehicle.id} className="vehicle-card">
                <div className="vehicle-info">
                  <h3 className="vehicle-name">{vehicle.brand} {vehicle.name}</h3>
                  <p className="vehicle-type">{vehicle.type}</p>
                  <p className="vehicle-price">${vehicle.rentalPrice}/day</p>
                  <p className="vehicle-description">{vehicle.description}</p>
                </div>
                <div className="vehicle-actions">
                  <button
                    className="book-button"
                    onClick={() => handleBookVehicle(vehicle)}
                    disabled={bookingLoading === vehicle.id}
                  >
                    {bookingLoading === vehicle.id ? 'Booking...' : 'Book Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showBookingForm && (
        <div className="booking-modal-overlay">
          <div className="booking-modal">
            <h2>Book Vehicle</h2>
            <form onSubmit={handleBookingSubmit} className="booking-form">
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={bookingForm.customerName}
                  onChange={(e) => setBookingForm({...bookingForm, customerName: e.target.value})}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={bookingForm.customerEmail}
                  onChange={(e) => setBookingForm({...bookingForm, customerEmail: e.target.value})}
                  required
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm({...bookingForm, customerPhone: e.target.value})}
                  required
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={bookingForm.startDate}
                  onChange={(e) => setBookingForm({...bookingForm, startDate: e.target.value})}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={bookingForm.endDate}
                  onChange={(e) => setBookingForm({...bookingForm, endDate: e.target.value})}
                  required
                  min={bookingForm.startDate || new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="booking-actions">
                <button type="submit" className="confirm-booking-btn">
                  Confirm Booking
                </button>
                <button type="button" onClick={handleCancelBooking} className="cancel-booking-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
