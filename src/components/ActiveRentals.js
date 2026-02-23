import React, { useState, useEffect, useCallback } from 'react';
import { rentalAPI, vehicleAPI } from '../services/api';
import './ActiveRentals.css';

const ActiveRentals = () => {
  const [activeRentals, setActiveRentals] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [user, setUser] = useState(null);
  const [endingRental, setEndingRental] = useState(null);

  const fetchVehicles = useCallback(async (rentals) => {
    const vehicleIds = [...new Set(rentals.map(r => r.vehicleId))];
    const vehiclePromises = vehicleIds.map(id => vehicleAPI.getVehicleById(id));
    try {
      const vehicleData = await Promise.all(vehiclePromises);
      const vehicleMap = {};
      vehicleData.forEach(vehicle => {
        vehicleMap[vehicle.id] = vehicle;
      });
      setVehicles(vehicleMap);
    } catch (err) {
      console.error('Failed to fetch vehicle details:', err);
    }
  }, []);

  const fetchActiveRentals = useCallback(async () => {
    try {
      const rentals = await rentalAPI.getRentalsByStatus('ACTIVE');
      setActiveRentals(Array.isArray(rentals) ? rentals : []);
      await fetchVehicles(rentals);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load active rentals.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchVehicles]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchActiveRentals();
  }, [fetchActiveRentals]);

  const handleEndRental = async (rentalId) => {
    try {
      setEndingRental(rentalId);
      setError(null);
      await rentalAPI.completeRental(rentalId);
      await fetchActiveRentals(); // Refresh the list
    } catch (err) {
      setError('Failed to end rental.');
      console.error('Error ending rental:', err);
    } finally {
      setEndingRental(null);
    }
  };

  useEffect(() => {
    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    setUser(currentUser);

    fetchActiveRentals();

    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(fetchActiveRentals, 30000);

    return () => clearInterval(interval);
  }, [fetchActiveRentals]);

  return (
    <div className="active-rentals-container">
      <div className="active-rentals-header">
        <h2 className="active-rentals-title">Active Rentals</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <button
            className="refresh-button"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading && <p className="loading-message">Loading active rentals...</p>}

      {!loading && !error && (
        <table className="active-rentals-table">
          <thead>
            <tr>
              <th>Rental ID</th>
              <th>Customer Name</th>
              <th>Vehicle</th>
              <th>Rented By</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {activeRentals.length === 0 ? (
              <tr>
                <td colSpan="9" className="no-data-message">No active rentals found.</td>
              </tr>
            ) : (
              activeRentals.map(rental => {
                const vehicle = vehicles[rental.vehicleId];
                const isUserRental = user && rental.userId === user.id;
                return (
                  <tr key={rental.id}>
                    <td>#{rental.id}</td>
                    <td>{rental.customerName || rental.customerEmail}</td>
                    <td>
                      {vehicle ? `${vehicle.brand} ${vehicle.name}` : rental.vehicleName || `Vehicle ${rental.vehicleId}`}
                    </td>
                    <td>{rental.userName || 'N/A'}</td>
                    <td>{new Date(rental.startDate).toLocaleDateString()}</td>
                    <td>{new Date(rental.endDate).toLocaleDateString()}</td>
                    <td>${rental.totalPrice?.toFixed(2)}</td>
                    <td>
                      <span className="status-active">{rental.status}</span>
                    </td>
                    <td>
                      {isUserRental && (
                        <button
                          onClick={() => handleEndRental(rental.id)}
                          disabled={endingRental === rental.id}
                          style={{
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            padding: '5px 10px',
                            borderRadius: '4px',
                            cursor: endingRental === rental.id ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {endingRental === rental.id ? 'Ending...' : 'End Rental'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ActiveRentals;
