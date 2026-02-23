import React, { useState } from 'react';
import { vehicleAPI } from '../services/api';

const VehicleForm = ({ onVehicleAdded, editingVehicle, onUpdateComplete }) => {
  const [formData, setFormData] = useState({
    name: editingVehicle?.name || '',
    type: editingVehicle?.type || 'CAR',
    brand: editingVehicle?.brand || '',
    rentalPrice: editingVehicle?.rentalPrice || '',
    description: editingVehicle?.description || '',
    status: editingVehicle?.status || 'AVAILABLE'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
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
      const vehicleData = {
        ...formData,
        rentalPrice: parseFloat(formData.rentalPrice)
      };

      if (editingVehicle) {
        await vehicleAPI.updateVehicle(editingVehicle.id, vehicleData);
        onUpdateComplete();
      } else {
        await vehicleAPI.createVehicle(vehicleData);
        onVehicleAdded();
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
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
      
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Vehicle Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={styles.input}
            placeholder="e.g., Toyota Camry"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Type:</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            style={styles.select}
          >
            <option value="CAR">Car</option>
            <option value="BIKE">Bike</option>
            <option value="SCOOTER">Scooter</option>
            <option value="TRUCK">Truck</option>
            <option value="VAN">Van</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Brand:</label>
          <input
            type="text"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            required
            style={styles.input}
            placeholder="e.g., Toyota"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Rental Price (per day):</label>
          <input
            type="number"
            name="rentalPrice"
            value={formData.rentalPrice}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            style={styles.input}
            placeholder="e.g., 50.00"
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Status:</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            style={styles.select}
          >
            <option value="AVAILABLE">Available</option>
            <option value="RENTED">Rented</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="OUT_OF_SERVICE">Out of Service</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Description:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            style={styles.textarea}
            placeholder="Enter vehicle description..."
          />
        </div>

        <div style={styles.buttonGroup}>
          <button 
            type="submit" 
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {})
            }}
          >
            {loading ? 'Saving...' : (editingVehicle ? 'Update Vehicle' : 'Add Vehicle')}
          </button>
          
          {editingVehicle && (
            <button 
              type="button"
              onClick={onUpdateComplete}
              style={{
                ...styles.button,
                backgroundColor: '#6c757d'
              }}
            >
              Cancel
            </button>
          )}

        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#f8f9fa',
    padding: '2rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    color: '#333'
  },
  input: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  select: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem'
  },
  textarea: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    resize: 'vertical'
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem'
  },
  button: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem'
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    cursor: 'not-allowed'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  }
};

export default VehicleForm;
