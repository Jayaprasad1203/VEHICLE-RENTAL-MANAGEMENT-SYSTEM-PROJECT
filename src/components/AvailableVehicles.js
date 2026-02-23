import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleAPI } from '../services/api';

const AvailableVehicles = () => {
  const navigate = useNavigate();
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAvailableVehicles = async () => {
      try {
        setLoading(true);
        const vehicles = await vehicleAPI.getVehiclesByStatus('AVAILABLE');
        const filteredVehicles = Array.isArray(vehicles) ? vehicles.filter(vehicle => vehicle.status === 'AVAILABLE') : [];
        setAvailableVehicles(filteredVehicles);
      } catch (err) {
        setError('Failed to load available vehicles.');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableVehicles();
  }, []);

  return (
    <div style={{ padding: '20px', fontSize: '1.1rem' }}>
      <h2 style={{ marginBottom: '20px' }}>Available Vehicles</h2>
      {loading && <p>Loading available vehicles...</p>}
      {error && <p className="error-message">{error}</p>}
      {!loading && !error && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6', color: '#000000' }}>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Vehicle ID</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Name</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Brand</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Rental Price</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Status</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {availableVehicles.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '10px' }}>No available vehicles found.</td>
              </tr>
            ) : (
              availableVehicles.map(vehicle => (
                <tr key={vehicle.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{vehicle.id}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{vehicle.name}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{vehicle.brand}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>${vehicle.rentalPrice}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>{vehicle.status}</td>
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                    <button
                      onClick={() => navigate('/book-vehicle', { state: { vehicle } })}
                      style={{
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Book Now
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AvailableVehicles;
