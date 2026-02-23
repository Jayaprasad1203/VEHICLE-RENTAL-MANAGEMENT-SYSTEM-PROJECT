import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { vehicleAPI, rentalAPI } from '../services/api';
import './Analysis.css';

const Analysis = () => {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    availableVehicles: 0,
    rentedVehicles: 0,
    totalRentals: 0,
    activeRentals: 0,
    completedRentals: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [realTimeData, setRealTimeData] = useState([]);

  useEffect(() => {
    fetchAnalysisData();
    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchAnalysisData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnalysisData = async () => {
    try {
      setLoading(true);
      const [vehiclesData, rentalsData] = await Promise.all([
        vehicleAPI.getAllVehicles(),
        rentalAPI.getAllRentals()
      ]);

      const vehicles = Array.isArray(vehiclesData) ? vehiclesData : [];
      const rentals = Array.isArray(rentalsData) ? rentalsData : [];

      const totalVehicles = vehicles.length;
      const availableVehicles = vehicles.filter(v => v && v.status === 'AVAILABLE').length;
      const rentedVehicles = vehicles.filter(v => v && v.status === 'RENTED').length;
      const totalRentals = rentals.length;
      const activeRentals = rentals.filter(r => r && r.status === 'ACTIVE').length;
      const completedRentals = rentals.filter(r => r && r.status === 'COMPLETED').length;
      const revenue = rentals.reduce((sum, rental) => sum + ((rental && rental.totalPrice) || 0), 0);

      setStats({
        totalVehicles,
        availableVehicles,
        rentedVehicles,
        totalRentals,
        activeRentals,
        completedRentals,
        revenue
      });

      // Update real-time data for line chart
      const now = new Date();
      const newDataPoint = {
        time: now.toLocaleTimeString(),
        activeRentals,
        availableVehicles,
        revenue
      };
      setRealTimeData(prev => [...prev.slice(-9), newDataPoint]); // Keep last 10 points

    } catch (err) {
      setError('Failed to fetch analysis data');
    } finally {
      setLoading(false);
    }
  };

  const vehicleStatusData = [
    { name: 'Available', value: stats.availableVehicles, color: '#10b981' },
    { name: 'Rented', value: stats.rentedVehicles, color: '#ef4444' },
    { name: 'Maintenance', value: stats.totalVehicles - stats.availableVehicles - stats.rentedVehicles, color: '#f59e0b' }
  ];

  const rentalStatusData = [
    { name: 'Active', value: stats.activeRentals, color: '#3b82f6' },
    { name: 'Completed', value: stats.completedRentals, color: '#10b981' },
    { name: 'Pending', value: stats.totalRentals - stats.activeRentals - stats.completedRentals, color: '#f59e0b' }
  ];

  const barChartData = [
    { name: 'Vehicles', total: stats.totalVehicles, available: stats.availableVehicles, rented: stats.rentedVehicles },
    { name: 'Rentals', total: stats.totalRentals, active: stats.activeRentals, completed: stats.completedRentals }
  ];

  if (loading && realTimeData.length === 0) {
    return (
      <div className="analysis-container">
        <div className="loading-spinner"></div>
        <p>Loading analysis data...</p>
      </div>
    );
  }

  return (
    <div className="analysis-container">
      <header className="analysis-header">
        <h1>Analytics Dashboard</h1>
        <p>Real-time insights into vehicle rental operations</p>
        <button onClick={fetchAnalysisData} className="refresh-btn">
          🔄 Refresh Data
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Vehicles</h3>
          <div className="metric-value">{stats.totalVehicles}</div>
        </div>
        <div className="metric-card">
          <h3>Available Vehicles</h3>
          <div className="metric-value available">{stats.availableVehicles}</div>
        </div>
        <div className="metric-card">
          <h3>Active Rentals</h3>
          <div className="metric-value active">{stats.activeRentals}</div>
        </div>
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <div className="metric-value revenue">${stats.revenue.toFixed(2)}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Vehicle Status Pie Chart */}
        <div className="chart-card">
          <h3>Vehicle Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={vehicleStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {vehicleStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Rental Status Pie Chart */}
        <div className="chart-card">
          <h3>Rental Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={rentalStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {rentalStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="chart-card full-width">
          <h3>Overview Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#8884d8" name="Total" />
              <Bar dataKey="available" fill="#10b981" name="Available" />
              <Bar dataKey="active" fill="#3b82f6" name="Active" />
              <Bar dataKey="rented" fill="#ef4444" name="Rented" />
              <Bar dataKey="completed" fill="#10b981" name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Real-time Line Chart */}
        <div className="chart-card full-width">
          <h3>Real-time Tracking</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={realTimeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="activeRentals" stroke="#3b82f6" strokeWidth={2} name="Active Rentals" />
              <Line type="monotone" dataKey="availableVehicles" stroke="#10b981" strokeWidth={2} name="Available Vehicles" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
