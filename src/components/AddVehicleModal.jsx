import React, { useState } from 'react';
import { vehicleAPI } from '../services/api';
import './AddVehicleModal.css';

const AddVehicleModal = ({ isOpen, onClose, onVehicleAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    brand: '',
    rentalPrice: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const vehicleTypes = [
    { value: 'SEDAN', label: 'Sedan' },
    { value: 'SUV', label: 'SUV' },
    { value: 'HATCHBACK', label: 'Hatchback' },
    { value: 'COUPE', label: 'Coupe' },
    { value: 'CONVERTIBLE', label: 'Convertible' },
    { value: 'VAN', label: 'Van' },
    { value: 'TRUCK', label: 'Truck' },
    { value: 'MOTORCYCLE', label: 'Motorcycle' },
    { value: 'ELECTRIC', label: 'Electric' },
    { value: 'HYBRID', label: 'Hybrid' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate required fields
      if (!formData.name || !formData.type || !formData.brand || !formData.rentalPrice) {
        throw new Error('Please fill in all required fields');
      }

      // Convert rentalPrice to number
      const vehicleData = {
        ...formData,
        rentalPrice: parseFloat(formData.rentalPrice)
      };

      await vehicleAPI.createVehicle(vehicleData);

      // Reset form
      setFormData({
        name: '',
        type: '',
        brand: '',
        rentalPrice: '',
        description: ''
      });

      // Notify parent component
      if (onVehicleAdded) {
        onVehicleAdded();
      }

      // Close modal
      onClose();

    } catch (err) {
      setError(err.message || 'Failed to add vehicle');
      console.error('Error adding vehicle:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add New Vehicle</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="vehicle-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="name">Vehicle Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Toyota Camry 2023"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="type">Vehicle Type *</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Type</option>
              {vehicleTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="brand">Brand *</label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              placeholder="e.g., Toyota"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rentalPrice">Daily Rental Price ($) *</label>
            <input
              type="number"
              id="rentalPrice"
              name="rentalPrice"
              value={formData.rentalPrice}
              onChange={handleInputChange}
              placeholder="e.g., 45.00"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Optional description of the vehicle..."
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Adding Vehicle...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVehicleModal;
