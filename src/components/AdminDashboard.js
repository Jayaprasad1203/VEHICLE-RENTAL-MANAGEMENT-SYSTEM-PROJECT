import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rentalAPI, vehicleAPI } from '../services/api';
import AddVehicleModal from './AddVehicleModal';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingRequests, setPendingRequests] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const [pendingRentals, vehiclesData] = await Promise.all([
        rentalAPI.getRentalsByStatus('PENDING'),
        vehicleAPI.getAllVehicles()
      ]);

      setPendingRequests(Array.isArray(pendingRentals) ? pendingRentals : []);

      // Create vehicle map for quick lookup
      const vehicleMap = {};
      vehiclesData.forEach(vehicle => {
        vehicleMap[vehicle.id] = vehicle;
      });
      setVehicles(vehicleMap);
      setError(null);
    } catch (err) {
      setError('Failed to load pending requests.');
      console.error('Error fetching pending requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (rentalId) => {
    try {
      setActionLoading(rentalId);
      setError(null);
      setSuccessMessage('');

      await rentalAPI.approveRental(rentalId);

      setSuccessMessage('Booking request approved successfully!');
      await fetchPendingRequests(); // Refresh the list

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to approve booking request.');
      console.error('Error approving request:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRequest = async (rentalId) => {
    try {
      setActionLoading(rentalId);
      setError(null);
      setSuccessMessage('');

      await rentalAPI.cancelRental(rentalId);

      setSuccessMessage('Booking request rejected.');
      await fetchPendingRequests(); // Refresh the list

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to reject booking request.');
      console.error('Error rejecting request:', err);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-message">Loading pending requests...</div>
      </div>
    );
  }

  const handleGenerateReport = () => {
    navigate('/admin/reports');
  };

  const handleAddVehicle = () => {
    setShowAddVehicleModal(true);
  };

  const handleVehicleAdded = () => {
    setSuccessMessage('Vehicle added successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
    // Refresh vehicle data if needed
    fetchPendingRequests();
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard - Pending Booking Requests</h1>
        <p>Review and manage vehicle rental requests</p>
        <button className="generate-report-btn" onClick={handleGenerateReport}>
          📊 Generate Report
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <div className="pending-requests-section">
        {pendingRequests.length === 0 ? (
          <div className="no-requests">
            <h3>No pending requests</h3>
            <p>All booking requests have been processed.</p>
          </div>
        ) : (
          <div className="requests-grid">
            {pendingRequests.map(request => {
              const vehicle = vehicles[request.vehicleId];
              return (
                <div key={request.id} className="request-card">
                  <div className="request-header">
                    <h3>Booking Request #{request.id}</h3>
                    <span className="status-badge pending">PENDING</span>
                  </div>

                  <div className="request-details">
                    <div className="detail-row">
                      <span className="label">Customer:</span>
                      <span className="value">{request.customerName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Email:</span>
                      <span className="value">{request.customerEmail}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Phone:</span>
                      <span className="value">{request.customerPhone}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Vehicle:</span>
                      <span className="value">
                        {vehicle ? `${vehicle.brand} ${vehicle.name} (${vehicle.type})` : `Vehicle ${request.vehicleId}`}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Rental Period:</span>
                      <span className="value">
                        {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Total Price:</span>
                      <span className="value">${request.totalPrice?.toFixed(2)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Requested on:</span>
                      <span className="value">{new Date(request.createdAt || Date.now()).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="request-actions">
                    <button
                      className="approve-btn"
                      onClick={() => handleApproveRequest(request.id)}
                      disabled={actionLoading === request.id}
                    >
                      {actionLoading === request.id ? 'Approving...' : '✅ Approve'}
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() => handleRejectRequest(request.id)}
                      disabled={actionLoading === request.id}
                    >
                      {actionLoading === request.id ? 'Rejecting...' : '❌ Reject'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Actions Section */}
      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          <button className="quick-action-btn add-vehicle-btn" onClick={handleAddVehicle}>
            🚗 Add New Vehicle
          </button>
          <button className="quick-action-btn manage-vehicles-btn" onClick={() => navigate('/admin/vehicles')}>
            📋 Manage Vehicles
          </button>
          <button className="quick-action-btn view-reports-btn" onClick={handleGenerateReport}>
            📊 View Reports
          </button>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      <AddVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onVehicleAdded={handleVehicleAdded}
      />
    </div>
  );
};

export default AdminDashboard;
