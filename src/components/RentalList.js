import React, { useState, useEffect } from 'react';
import { rentalAPI } from '../services/api';
import './RentalList.css';

const RentalList = () => {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRental, setSelectedRental] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await rentalAPI.getAllRentals();
      setRentals(data);
    } catch (err) {
      setError('Failed to fetch rentals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (rentalId) => {
    setActionLoading(true);
    try {
      await rentalAPI.approveRental(rentalId);
      fetchRentals();
    } catch (err) {
      setError('Failed to approve rental');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (rentalId) => {
    setActionLoading(true);
    try {
      await rentalAPI.cancelRental(rentalId);
      fetchRentals();
    } catch (err) {
      setError('Failed to reject rental');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div>Loading rentals...</div>;
  }

  return (
    <div className="rental-list-container">
      <h2>Rental Requests</h2>
      {error && <div className="error-message">{error}</div>}
      {rentals.length === 0 ? (
        <p>No rental requests found.</p>
      ) : (
        <table className="rental-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer Name</th>
              <th>Customer Email</th>
              <th>Vehicle</th>
              <th>Status</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rentals.map(rental => (
              <tr key={rental.id}>
                <td>{rental.id}</td>
                <td>{rental.customerName || 'N/A'}</td>
                <td>{rental.customerEmail}</td>
                <td>{rental.vehicleName || `Vehicle ${rental.vehicleId}`}</td>
                <td>
                  <span className={`status-badge status-${rental.status.toLowerCase()}`}>
                    {rental.status}
                  </span>
                </td>
                <td>{new Date(rental.startDate).toLocaleDateString()}</td>
                <td>{new Date(rental.endDate).toLocaleDateString()}</td>
                <td>${rental.totalPrice ? rental.totalPrice.toFixed(2) : 'N/A'}</td>
                <td>
                  {rental.status === 'PENDING' && (
                    <div className="action-buttons">
                      <button
                        onClick={() => handleApprove(rental.id)}
                        disabled={actionLoading}
                        className="approve-btn"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(rental.id)}
                        disabled={actionLoading}
                        className="reject-btn"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {rental.status !== 'PENDING' && <span className="no-actions">No actions available</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RentalList;
