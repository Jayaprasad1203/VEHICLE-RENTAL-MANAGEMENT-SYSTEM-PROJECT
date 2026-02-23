import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { vehicleAPI, rentalAPI } from "../services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalVehicles: 0,
    availableVehicles: 0,
    totalRentals: 0,
    activeRentals: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentVehicles, setRecentVehicles] = useState([]);
  const [recentRentals, setRecentRentals] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [vehiclesData, rentalsData] = await Promise.all([
          vehicleAPI.getAllVehicles(),
          rentalAPI.getAllRentals()
        ]);

        // Ensure we have arrays (handle cases where API might return null/undefined)
        const vehicles = Array.isArray(vehiclesData) ? vehiclesData : [];
        const rentals = Array.isArray(rentalsData) ? rentalsData : [];

        // Calculate statistics with null checking
        const totalVehicles = vehicles.length;
        const availableVehicles = vehicles.filter(v => v && v.status === 'AVAILABLE').length;
        const totalRentals = rentals.length;
        const activeRentals = rentals.filter(r => r && r.status === 'ACTIVE').length;
        const revenue = rentals.reduce((sum, rental) => sum + ((rental && rental.totalPrice) || 0), 0);

        setStats({
          totalVehicles,
          availableVehicles,
          totalRentals,
          activeRentals,
          revenue
        });

        // Get recent data with null checking
        const validVehicles = vehicles.filter(v => v != null);
        const validRentals = rentals.filter(r => r != null);

        setRecentVehicles(validVehicles.slice(-5).reverse());
        setRecentRentals(validRentals.slice(-5).reverse());

        // Get pending rental requests
        const pendingRentals = validRentals.filter(r => r && r.status === 'PENDING');
        setPendingRequests(pendingRentals);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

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

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to Vehicle Rental Management System</p>
      </header>

      {/* Statistics Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Vehicles"
          value={stats.totalVehicles}
          icon="🚗"
          color="#4f46e5"
        />
        <StatCard
          title="Available Vehicles"
          value={stats.availableVehicles}
          icon="✅"
          color="#10b981"
          subtitle={`${Math.round((stats.availableVehicles / stats.totalVehicles) * 100)}% available`}
          onClick={() => navigate('/available-vehicles')}
        />
        <StatCard
          title="Total Rentals"
          value={stats.totalRentals}
          icon="📋"
          color="#f59e0b"
          onClick={() => navigate('/rentals')}
        />
        <StatCard
          title="Active Rentals"
          value={stats.activeRentals}
          icon="🔥"
          color="#ef4444"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.revenue.toFixed(2)}`}
          icon="💰"
          color="#8b5cf6"
        />
        <StatCard
          title="Analysis"
          value="📊"
          icon="📈"
          color="#06b6d4"
          onClick={() => navigate('/analysis')}
        />
      </div>

      {/* Recent Activity Sections */}
      <div className="dashboard-sections">
        <div className="dashboard-section">
          <h3>Recent Vehicles</h3>
          <div className="recent-list">
            {recentVehicles.map(vehicle => (
              <div key={vehicle.id} className="recent-item">
                <span className="item-icon">🚗</span>
                <div className="item-details">
                  <span className="item-title">{vehicle.name}</span>
                  <span className="item-subtitle">{vehicle.brand} • ${vehicle.rentalPrice}/day</span>
                </div>
                <span className={`item-status status-${vehicle.status.toLowerCase()}`}>
                  {vehicle.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h3>Recent Rentals</h3>
          <div className="recent-list">
            {recentRentals.map(rental => (
              <div key={rental.id} className="recent-item">
                <span className="item-icon">📋</span>
                <div className="item-details">
                  <span className="item-title">{rental.customerName}</span>
                  <span className="item-subtitle">${rental.totalPrice} • {new Date(rental.startDate).toLocaleDateString()}</span>
                </div>
                <span className={`item-status status-${rental.status.toLowerCase()}`}>
                  {rental.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn primary">
            <span>➕</span>
            Add New Vehicle
          </button>
          <button
            className="action-btn secondary"
            onClick={() => navigate('/active-rentals')}
          >
            <span>📋</span>
            View Active Rentals
          </button>
          <button className="action-btn tertiary">
            <span>📊</span>
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
