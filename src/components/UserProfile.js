import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rentalAPI, vehicleAPI } from '../services/api';
import VehicleForm from './VehicleForm';
import './UserProfile.css';

const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState({
    totalVehicles: 0,
    availableVehicles: 0,
    totalRentals: 0,
    activeRentals: 0,
    revenue: 0
  });
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [requestStatus, setRequestStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [notification, setNotification] = useState('');
  const [previousRentals, setPreviousRentals] = useState([]);
  const [chatMessages, setChatMessages] = useState([
    { type: 'bot', text: 'Hello! How can I help you with your vehicle rental today?' },
    { type: 'bot', text: 'Here are some frequently asked questions:' }
  ]);
  const faqs = [
    { question: 'How do I book a vehicle?', answer: 'To book a vehicle, select one from the list above and click "Book". Fill in the form and submit your request. An admin will approve it.' },
    { question: 'What are the rental rates?', answer: 'Rental rates vary by vehicle. Check the vehicle details for pricing per day.' },
    { question: 'How can I cancel a booking?', answer: 'Contact customer support or your admin to cancel a booking.' },
    { question: 'What if I have issues with the vehicle?', answer: 'Report any issues to customer support immediately.' },
    { question: 'How do I view my rental history?', answer: 'Your rental history is displayed below if you are an admin, or check your active rentals.' },
    { question: 'What payment methods are accepted?', answer: 'Payments are handled through the system; contact admin for details.' }
  ];

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    setUser(currentUser);
    if (currentUser) {
      fetchUserRentals(currentUser.email);
      loadVehicleData(currentUser.email);

      // Check for rental status updates every 30 seconds
      const interval = setInterval(() => {
        fetchUserRentals(currentUser.email);
        loadVehicleData(currentUser.email);
      }, 30000);

      return () => clearInterval(interval);
    }
  }, []);

  const fetchUserRentals = async (email) => {
    try {
      const data = await rentalAPI.getRentalsByCustomerEmail(email);

      // Check for status changes from PENDING to ACTIVE
      const currentPendingRentals = previousRentals.filter(r => r.status === 'PENDING');
      const newActiveRentals = data.filter(r => r.status === 'ACTIVE');

      // Find rentals that were approved
      const approvedRentals = newActiveRentals.filter(newRental =>
        currentPendingRentals.some(prevRental =>
          prevRental.id === newRental.id && prevRental.status === 'PENDING'
        )
      );

      if (approvedRentals.length > 0) {
        setNotification(`🎉 Great news! Your booking request for ${approvedRentals[0].vehicleName || 'vehicle'} has been approved and is now active!`);
        setTimeout(() => setNotification(''), 10000); // Clear notification after 10 seconds
      }

      setPreviousRentals(data);
      setRentals(data);
    } catch (err) {
      setError('Failed to fetch rentals');
    }
  };

  const loadVehicleData = async (email) => {
    try {
      const [vehiclesData, rentalsData] = await Promise.all([
        vehicleAPI.getAllVehicles(),
        rentalAPI.getRentalsByCustomerEmail(email)
      ]);

      const vehiclesList = Array.isArray(vehiclesData) ? vehiclesData : [];
      const rentalsList = Array.isArray(rentalsData) ? rentalsData : [];

      setVehicles(vehiclesList);

      // Calculate stats
      const totalVehicles = vehiclesList.length;
      const availableVehicles = vehiclesList.filter(v => v && v.status === 'AVAILABLE').length;
      const totalRentals = rentalsList.length;
      const activeRentals = rentalsList.filter(r => r && r.status === 'ACTIVE').length;
      const revenue = rentalsList.reduce((sum, rental) => sum + ((rental && rental.totalPrice) || 0), 0);

      setStats({
        totalVehicles,
        availableVehicles,
        totalRentals,
        activeRentals,
        revenue
      });
    } catch (err) {
      setError('Failed to load vehicle data');
    }
  };

  const handleRequestRental = async () => {
    if (!selectedVehicleId) {
      setRequestStatus('Please select a vehicle to request rental.');
      return;
    }
    setLoading(true);
    setRequestStatus('');
    setError('');
    try {
      const selectedVehicle = vehicles.find(v => v.id.toString() === selectedVehicleId);
      if (!selectedVehicle) {
        setError('Selected vehicle not found.');
        return;
      }

      const startDate = new Date();
      const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      const totalPrice = selectedVehicle.rentalPrice * days;

      const rentalRequest = {
        vehicleId: parseInt(selectedVehicleId),
        customerName: user.name || user.email.split('@')[0],
        customerEmail: user.email,
        customerPhone: user.phone || '+1234567890',
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalPrice: totalPrice,
        status: 'PENDING'
      };

      await rentalAPI.createRental(rentalRequest);
      setRequestStatus('Rental request submitted successfully.');
      fetchUserRentals(user.email);
      loadVehicleData(user.email);
      setSelectedVehicleId('');
    } catch (err) {
      console.error('Rental request error:', err);
      setError('Failed to submit rental request.');
    } finally {
      setLoading(false);
    }
  };

  const handleFaqClick = (faq) => {
    setChatMessages(prev => [
      ...prev,
      { type: 'user', text: faq.question },
      { type: 'bot', text: faq.answer }
    ]);
  };

  const handleEndRide = async (rentalId) => {
    if (window.confirm('Are you sure you want to end this ride?')) {
      setLoading(true);
      setError('');
      try {
        await rentalAPI.completeRental(rentalId);
        // Refresh rentals data
        fetchUserRentals(user.email);
        loadVehicleData(user.email);
        setNotification('Ride ended successfully!');
        setTimeout(() => setNotification(''), 5000);
      } catch (err) {
        console.error('Error ending ride:', err);
        setError('Failed to end ride. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  if (!user) {
    return (
      <div className="user-profile-container">
        <div className="profile-not-logged-in">
          <h2>Access Denied</h2>
          <p>Please login to view your profile.</p>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon, color, subtitle, onClick }) => (
    <div
      className={`stat-card ${onClick ? 'clickable' : ''}`}
      style={{ borderLeft: `4px solid ${color}`, cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <div className="stat-icon" style={{ backgroundColor: color }}>
        {icon}
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
    </div>
  );

  return (
    <div className="user-profile-container">
      {/* Notification */}
      {notification && (
        <div className="notification success-notification">
          {notification}
        </div>
      )}

      <div className="profile-layout">
        {/* Main Content */}
        <div className="profile-main">
          <div className="profile-header">
            <h2>👋 Welcome, {user.name || user.email.split('@')[0]}!</h2>
            <div className="user-info-card">
              <h2 className="profile-title">👤 User Profile</h2>
              <div className="user-details">
                <div className="detail-row">
                  <span className="detail-label">Name:</span>
                  <span className="detail-value">{user.name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Role:</span>
                  <span className="detail-value role-badge">{user.role === 'admin' ? '👑 Administrator' : '👤 User'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Member Since:</span>
                  <span className="detail-value">{new Date(user.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

         

        

          {/* Add Vehicle Button - Only for Admin */}
          {user.role === 'admin' && (
            <div className="add-vehicle-button-container" style={{ marginTop: '20px' }}>
              <button
                className="add-vehicle-button"
                onClick={() => setShowVehicleForm(!showVehicleForm)}
              >
                {showVehicleForm ? '❌ Cancel' : '➕ Add New Vehicle'}
              </button>
            </div>
          )}
          {selectedVehicleId && (
            <div className="booking-form-container">
              <h3>Booking Request</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const selectedVehicle = vehicles.find(v => v.id.toString() === selectedVehicleId);
                    if (!selectedVehicle) {
                      setError('Selected vehicle not found.');
                      return;
                    }
                    const startDate = new Date();
                    const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
                    const totalPrice = selectedVehicle.rentalPrice * days;
                    const rentalRequest = {
                      vehicleId: parseInt(selectedVehicleId),
                      customerName: user.name || user.email.split('@')[0],
                      customerEmail: user.email,
                      customerPhone: user.phone || '+1234567890',
                      startDate: startDate.toISOString(),
                      endDate: endDate.toISOString(),
                      totalPrice: totalPrice,
                      status: 'PENDING'
                    };
                    await rentalAPI.createRental(rentalRequest);
                    setRequestStatus('Booking request sent successfully! Waiting for admin approval.');
                    setSelectedVehicleId('');
                  } catch (err) {
                    setError('Failed to submit rental request.');
                  }
                }}
              >
                <div>
                  <label>Vehicle ID:</label>
                  <input type="text" value={selectedVehicleId} readOnly />
                </div>
                <div>
                  <label>Name:</label>
                  <input type="text" value={user.name || ''} readOnly />
                </div>
                <div>
                  <label>Email:</label>
                  <input type="email" value={user.email} readOnly />
                </div>
                <div>
                  <label>Phone:</label>
                  <input
                    type="tel"
                    defaultValue={user.phone || ''}
                    onChange={(e) => {
                      user.phone = e.target.value;
                    }}
                  />
                </div>
                <button type="submit" className="submit-button primary">Submit Booking Request</button>
                <button
                  type="button"
                  className="cancel-button secondary"
                  onClick={() => setSelectedVehicleId('')}
                >
                  Cancel
                </button>
              </form>
              {requestStatus && <p className="success-message">{requestStatus}</p>}
              {error && <p className="error-message">{error}</p>}
            </div>
          )}

          {/* Active Rentals Section - For Users */}
          {user.role !== 'admin' && (
            <div className="profile-section" style={{ marginTop: '30px' }}>
              <h3 className="section-title">🚗 Active Rentals</h3>
              {error && <div className="error-message">{error}</div>}
              <div className="rentals-list">
                {rentals.filter(r => r.status === 'ACTIVE').length === 0 ? (
                  <div className="no-data">No active rentals found.</div>
                ) : (
                  rentals.filter(r => r.status === 'ACTIVE').map(rental => (
                    <div key={rental.id} className="rental-item">
                      <div className="rental-header">
                        <span className="rental-id">Rental #{rental.id}</span>
                        <span className={`status-badge ${rental.status.toLowerCase()}`}>
                          {rental.status}
                        </span>
                      </div>
                      <div className="rental-details">
                        <div className="detail-row">
                          <span className="detail-label">Vehicle:</span>
                          <span className="detail-value">{rental.vehicleName || `ID ${rental.vehicleId}`}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Start Date:</span>
                          <span className="detail-value">
                            {new Date(rental.startDate).toLocaleDateString()} {new Date(rental.startDate).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Current Duration:</span>
                          <span className="detail-value">
                            {(() => {
                              const start = new Date(rental.startDate);
                              const now = new Date();
                              const diffMs = now - start;
                              const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                              const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                              const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                              return `${diffDays}d ${diffHours}h ${diffMinutes}m`;
                            })()}
                          </span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Daily Rate:</span>
                          <span className="detail-value">${rental.dailyRate || rental.totalPrice || 'N/A'}/day</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Current Bill:</span>
                          <span className="detail-value">
                            ${(() => {
                              const start = new Date(rental.startDate);
                              const now = new Date();
                              const diffMs = now - start;
                              const days = diffMs / (1000 * 60 * 60 * 24);
                              const dailyRate = rental.dailyRate || (rental.totalPrice / 7) || 0; // Assuming 7 days if not specified
                              return (days * dailyRate).toFixed(2);
                            })()}
                          </span>
                        </div>
                      </div>
                      <div style={{ marginTop: '15px', textAlign: 'center' }}>
                        <button
                          className="submit-button primary"
                          onClick={() => handleEndRide(rental.id)}
                          disabled={loading}
                        >
                          {loading ? 'Ending Ride...' : '🏁 End Ride & Calculate Bill'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Rental History Section - Only for Admin */}
          {user.role === 'admin' && (
            <div className="profile-section" style={{ marginTop: '30px' }}>
              <h3 className="section-title">📋 Rental History</h3>
              {error && <div className="error-message">{error}</div>}
              <div className="rentals-list">
                {rentals.length === 0 ? (
                  <div className="no-data">No rental history found.</div>
                ) : (
                  rentals.map(rental => (
                    <div key={rental.id} className="rental-item">
                      <div className="rental-header">
                        <span className="rental-id">Rental #{rental.id}</span>
                        <span className={`status-badge ${rental.status.toLowerCase()}`}>
                          {rental.status}
                        </span>
                      </div>
                      <div className="rental-details">
                        <div className="detail-row">
                          <span className="detail-label">Vehicle:</span>
                          <span className="detail-value">ID {rental.vehicleId}</span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">Duration:</span>
                          <span className="detail-value">
                            {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        {rental.totalCost && (
                          <div className="detail-row">
                            <span className="detail-label">Total Cost:</span>
                            <span className="detail-value">${rental.totalCost}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="profile-sidebar">
          <div className="customer-support-section">
            <h3 className="section-title">💬 Customer Support</h3>
            <div className="chat-container">
              <div className="chat-messages">
                {chatMessages.map((msg, index) => (
                  <div key={index} className={`chat-message ${msg.type}`}>
                    <div className="message-bubble">
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="faq-buttons">
                {faqs.map((faq, index) => (
                  <button
                    key={index}
                    className="faq-button"
                    onClick={() => handleFaqClick(faq)}
                  >
                    {faq.question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
