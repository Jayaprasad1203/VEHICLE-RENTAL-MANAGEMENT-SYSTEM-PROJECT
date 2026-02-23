import React, { useState, useEffect } from 'react';
import VehicleForm from './components/VehicleForm';
import VehicleList from './components/VehicleList';
import { vehicleAPI } from './services/api';

function Home() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchVehicles();
  }, [refreshTrigger]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehicleAPI.getAllVehicles();
      setVehicles(response.data);
      setError(null);
    } catch (err) {
      setError('Error loading vehicles. Please check if the backend server is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateComplete = () => {
    setEditingVehicle(null);
    handleVehicleAdded();
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", minHeight: "100vh" }}>
      {/* Header */}
      <header style={{ 
        backgroundColor: "#007bff", 
        color: "white", 
        padding: "1rem", 
        textAlign: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <h1>Vehicle Rental Management</h1>
        <p>Your trusted partner in mobility</p>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
        
        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "1rem",
            borderRadius: "4px",
            marginBottom: "1rem"
          }}>
            {error}
            <button 
              onClick={fetchVehicles}
              style={{
                marginLeft: "1rem",
                padding: "0.25rem 0.5rem",
                backgroundColor: "#721c24",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Retry
            </button>
          </div>
        )}z

        {/* Vehicle Form */}
        <VehicleForm 
          onVehicleAdded={handleVehicleAdded}
          editingVehicle={editingVehicle}
          onUpdateComplete={handleUpdateComplete}
        />

        {/* Vehicle List */}
        {!loading && (
          <VehicleList 
            onEditVehicle={handleEditVehicle}
            refreshTrigger={refreshTrigger}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: "#343a40",
        color: "white",
        padding: "2rem",
        textAlign: "center",
        marginTop: "auto"
      }}>
        <p>&copy; 2025 Vehicle Rental Management. All rights reserved.</p>
        <p>Backend: Spring Boot • Frontend: React</p>
      </footer>
    </div>
  );
}

export default Home;
