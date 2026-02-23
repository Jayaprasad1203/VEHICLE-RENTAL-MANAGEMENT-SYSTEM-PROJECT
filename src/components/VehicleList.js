import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleAPI, rentalAPI, checkBackendConnectivity } from '../services/api';

const VehicleList = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'
  const [filterPrice, setFilterPrice] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ connected: false, message: 'Checking backend...' });
  const [currentUser, setCurrentUser] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'CAR',
    brand: '',
    rentalPrice: '',
    description: '',
    status: 'AVAILABLE'
  });

  // Check backend connectivity on component mount
  useEffect(() => {
    const checkConnectivity = async () => {
      const status = await checkBackendConnectivity();
      setBackendStatus(status);

      if (status.connected) {
        loadVehicles();
      } else {
        setError(status.message);
        setLoading(false);
      }
    };

    checkConnectivity();
  }, []);

  // Get current user on component mount
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(currentUser);
  }, []);

  // Load vehicles from API
  const loadVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const vehiclesData = await vehicleAPI.getAllVehicles();
      setVehicles(vehiclesData);
    } catch (err) {
      console.error('Error loading vehicles from API:', err);
      setError(err.message || 'Failed to load vehicles. Please try again.');
      
      // Update backend status if connection fails
      if (err.code === 'ECONNREFUSED' || err.message.includes('Backend server')) {
        setBackendStatus({ connected: false, message: err.message });
      }
    } finally {
      setLoading(false);
    }
  };

  // Retry loading vehicles
  const handleRetry = async () => {
    const status = await checkBackendConnectivity();
    setBackendStatus(status);
    
    if (status.connected) {
      loadVehicles();
    } else {
      setError(status.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const vehicleData = {
      ...formData,
      rentalPrice: parseFloat(formData.rentalPrice),
    };

    try {
      setLoading(true);
      setError(null);

      if (editingVehicle) {
        const response = await vehicleAPI.updateVehicle(editingVehicle.id, vehicleData);
        if (response && response.data && response.data.id) {
          setVehicles(prev => prev.map(v => v.id === editingVehicle.id ? response.data : v));
          setEditingVehicle(null);
        } else {
          throw new Error('Invalid response from update vehicle API');
        }
      } else {
        const response = await vehicleAPI.createVehicle(vehicleData);
        console.log('Create vehicle response:', response);
        if (response && response.id) {
          // Reload vehicles to ensure consistency
          await loadVehicles();
        } else if (response && response.data && response.data.id) {
          // Reload vehicles to ensure consistency
          await loadVehicles();
        } else {
          console.error('Unexpected response structure:', response);
          throw new Error('Invalid response from create vehicle API');
        }
      }

      // Reset form
      setFormData({
        name: '',
        type: 'CAR',
        brand: '',
        rentalPrice: '',
        description: '',
        status: 'AVAILABLE'
      });
      setShowForm(false);
    } catch (err) {
      console.error('Error saving vehicle:', err);
      setError('Failed to save vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      name: vehicle.name,
      type: vehicle.type,
      brand: vehicle.brand,
      rentalPrice: vehicle.rentalPrice,
      description: vehicle.description,
      status: vehicle.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        setLoading(true);
        setError(null);
        await vehicleAPI.deleteVehicle(id);
        setVehicles(prev => prev.filter(v => v.id !== id));
      } catch (err) {
        console.error('Error deleting vehicle:', err);
        setError('Failed to delete vehicle. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRentVehicle = async (vehicle) => {
    if (vehicle.status === 'AVAILABLE') {
      try {
        setLoading(true);
        setError(null);
        
        // Create rental data
        const rentalData = {
          vehicleId: vehicle.id,
          customerEmail: 'customer@example.com', // You might want to get this from user input
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
          status: 'ACTIVE'
        };

        // Call the API to create a rental
        await rentalAPI.createRental(rentalData);

        // Update vehicle status to 'RENTED'
        const updatedVehicle = { ...vehicle, status: 'RENTED' };
        setVehicles(prev => prev.map(v => v.id === vehicle.id ? updatedVehicle : v));
        
        // Show success message
        setError('Vehicle rented successfully!');
      } catch (err) {
        console.error('Error renting vehicle:', err);
        setError('Failed to rent vehicle. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      setError('This vehicle is not available for rent.');
    }
  };

  const handleEndRide = (vehicle) => {
    if (vehicle.status === 'RENTED') {
      if (window.confirm('Are you sure you want to end this ride?')) {
        try {
          // Update vehicle status to 'AVAILABLE' (frontend only)
          const updatedVehicle = { ...vehicle, status: 'AVAILABLE' };
          setVehicles(prev => prev.map(v => v.id === vehicle.id ? updatedVehicle : v));
          
          // Show success message
          setError('Ride ended successfully! The vehicle is now available for rent.');
        } catch (err) {
          console.error('Error ending ride:', err);
          setError('Failed to end ride. Please try again.');
        }
      }
    } else {
      setError('This vehicle is not currently rented.');
    }
  };

  // Filter and sort vehicles
  const filteredAndSortedVehicles = vehicles
    .filter(vehicle => vehicle && typeof vehicle === 'object' && vehicle.id && vehicle.status !== undefined && vehicle.name && vehicle.rentalPrice !== undefined)
    .filter(vehicle => {
      // Apply search filter
      const matchesSearch = searchTerm === '' ||
        (vehicle.name && vehicle.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (vehicle.brand && vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (vehicle.type && vehicle.type.toLowerCase().includes(searchTerm.toLowerCase()));

      // Apply price filter
      const matchesPrice = filterPrice === '' ||
        (vehicle.rentalPrice && vehicle.rentalPrice <= parseFloat(filterPrice));

      return matchesSearch && matchesPrice;
    })
    .sort((a, b) => {
      // Sort by rental price
      if (sortOrder === 'asc') {
        return (a.rentalPrice || 0) - (b.rentalPrice || 0);
      } else {
        return (b.rentalPrice || 0) - (a.rentalPrice || 0);
      }
    });

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'CAR',
      brand: '',
      rentalPrice: '',
      description: '',
      status: 'AVAILABLE'
    });
    setEditingVehicle(null);
    setShowForm(false);
  };

  const getStatusClass = (status) => {
    return `status-${status.toLowerCase()}`;
  };

  return (
    <div className="vehicle-list-container">
      <header className="vehicle-list-header">
        <h1>Vehicle Management</h1>
        <p>Manage your vehicle fleet with ease</p>
      </header>

      <div className="vehicle-controls">
        <div className="filter-container">
          <label>Sort by Rent Amount:</label>
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="sort-select">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
        <div className="filter-container">
          <label>Filter by Rental Price:</label>
          <input
            type="number"
            placeholder="Enter max rental price"
            value={filterPrice}
            onChange={(e) => setFilterPrice(e.target.value)}
            className="filter-input"
          />
        </div>
        <div className="search-container">
          <input
            type="text"
            placeholder="🔍 Search vehicles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="add-button primary"
          >
            {showForm ? '✕ Cancel' : '➕ Add New Vehicle'}
          </button>
        )}
      </div>

      {showForm && currentUser?.role === 'admin' && (
        <div className="form-container">
          <h2>{editingVehicle ? '✏️ Edit Vehicle' : '➕ Add New Vehicle'}</h2>
          <form onSubmit={handleSubmit} className="vehicle-form">
            <div className="form-row">
              <div className="form-group">
                <label>Vehicle Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Type:</label>
                <select name="type" value={formData.type} onChange={handleInputChange} className="form-select">
                  <option value="CAR">🚗 Car</option>
                  <option value="BIKE">🚲 Bike</option>
                  <option value="SCOOTER">🛵 Scooter</option>
                  <option value="TRUCK">🚚 Truck</option>
                  <option value="VAN">🚐 Van</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Brand:</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Rental Price ($/day):</label>
                <input
                  type="number"
                  name="rentalPrice"
                  value={formData.rentalPrice}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status:</label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="form-select">
                  <option value="AVAILABLE">✅ Available</option>
                  <option value="RENTED">📋 Rented</option>
                  <option value="MAINTENANCE">🔧 Maintenance</option>
                  <option value="OUT_OF_SERVICE">🚫 Out of Service</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                className="form-textarea"
                placeholder="Enter vehicle description..."
              />
            </div>

            <div className="form-buttons">
              <button type="submit" className="submit-button primary">
                {editingVehicle ? '💾 Update' : '➕ Add'} Vehicle
              </button>
              <button type="button" onClick={resetForm} className="cancel-button secondary">
                ✕ Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
          <div className="error-actions">
            <button onClick={handleRetry} className="retry-button primary">
              🔄 Retry
            </button>
            <button onClick={() => setError(null)} className="close-error secondary">
              × Dismiss
            </button>
          </div>
        </div>
      )}

      {!backendStatus.connected && !loading && (
        <div className="backend-status">
          <div className="status-indicator disconnected"></div>
          <div className="status-message">
            <h3>Backend Connection Issue</h3>
            <p>{backendStatus.message}</p>
            <button onClick={handleRetry} className="retry-button primary">
              🔄 Check Connection
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading vehicles...</p>
        </div>
      )}

      <div className="vehicle-stats">
        <div className="stat-item">
          <span className="stat-number">{vehicles.filter(v => v && v.id).length}</span>
          <span className="stat-label">Total Vehicles</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{vehicles.filter(v => v && v.status && v.status === 'AVAILABLE').length}</span>
          <span className="stat-label">Available</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{vehicles.filter(v => v && v.status && v.status === 'RENTED').length}</span>
          <span className="stat-label">Rented</span>
        </div>
      </div>

      <div className="vehicle-grid">
        {filteredAndSortedVehicles.length === 0 ? (
          <div className="empty-state">
            <h3>🚗 No vehicles found</h3>
            <p>{searchTerm || filterPrice ? 'Try adjusting your search terms or filters' : 'Add your first vehicle to get started!'}</p>
          </div>
        ) : (
          filteredAndSortedVehicles.map(vehicle => (
            <div key={vehicle.id} className="vehicle-card">
              <div className="card-header">
                <h3>{vehicle.name}</h3>
                <span className={`status-badge ${getStatusClass(vehicle.status)}`}>
                  {vehicle.status}
                </span>
              </div>
              <div className="card-body">
                <div className="card-detail">
                  <span className="detail-label">🚗 Type</span>
                  <span className="detail-value">{vehicle.type}</span>
                </div>
                <div className="card-detail">
                  <span className="detail-label">🏷️ Brand</span>
                  <span className="detail-value">{vehicle.brand}</span>
                </div>
                <div className="card-detail">
                  <span className="detail-label">💰 Price</span>
                  <span className="detail-value">${vehicle.rentalPrice}/day</span>
                </div>
                {vehicle.description && (
                  <div className="card-detail">
                    <span className="detail-label">📝 Description</span>
                    <span className="detail-value">{vehicle.description}</span>
                  </div>
                )}
                <div className="card-timestamp">
                  Added: {new Date(vehicle.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="card-actions">
                {currentUser?.role === 'admin' && (
                  <>
                    <button onClick={() => handleEdit(vehicle)} className="action-button edit">
                      ✏️ Edit
                    </button>
                    <button onClick={() => handleDelete(vehicle.id)} className="action-button delete">
                      🗑️ Delete
                    </button>
                  </>
                )}
                {currentUser?.role !== 'admin' && vehicle.status === 'AVAILABLE' && (
                  <button
                    onClick={() => navigate('/book-vehicle', { state: { vehicle } })}
                    className="action-button book"
                  >
                    📅 Book
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VehicleList;
