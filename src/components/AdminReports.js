import React, { useState, useEffect } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { rentalAPI, vehicleAPI } from '../services/api';
import './AdminReports.css';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const AdminReports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [vehicles, rentals] = await Promise.all([
        vehicleAPI.getAllVehicles(),
        rentalAPI.getAllRentals()
      ]);

      // Process data for charts
      const vehicleStatus = {
        available: vehicles.filter(v => v.available).length,
        rented: vehicles.filter(v => !v.available).length,
        total: vehicles.length
      };

      const rentalStatus = {
        pending: rentals.filter(r => r.status === 'PENDING').length,
        approved: rentals.filter(r => r.status === 'APPROVED').length,
        active: rentals.filter(r => r.status === 'ACTIVE').length,
        completed: rentals.filter(r => r.status === 'COMPLETED').length,
        cancelled: rentals.filter(r => r.status === 'CANCELLED').length,
        total: rentals.length
      };

      // Vehicle type distribution
      const vehicleTypes = {};
      vehicles.forEach(vehicle => {
        vehicleTypes[vehicle.type] = (vehicleTypes[vehicle.type] || 0) + 1;
      });

      // Monthly bookings (last 6 months)
      const monthlyBookings = {};
      const currentDate = new Date();
      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        monthlyBookings[monthKey] = 0;
      }

      rentals.forEach(rental => {
        const rentalDate = new Date(rental.createdAt || rental.startDate);
        const monthKey = rentalDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        if (monthlyBookings.hasOwnProperty(monthKey)) {
          monthlyBookings[monthKey]++;
        }
      });

      setReportData({
        vehicleStatus,
        rentalStatus,
        vehicleTypes,
        monthlyBookings
      });
      setError(null);
    } catch (err) {
      setError('Failed to load report data.');
      console.error('Error fetching report data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-reports">
        <div className="loading-message">Generating report...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-reports">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-reports">
      <div className="reports-header">
        <h1>📊 Admin Reports</h1>
        <p>Comprehensive overview of vehicle rental system</p>
      </div>

      <div className="reports-grid">
        {/* Vehicle Status Overview */}
        <div className="report-card">
          <h3>🚗 Vehicle Status Overview</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Total Vehicles</span>
              <span className="stat-value">{reportData.vehicleStatus.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Available</span>
              <span className="stat-value available">{reportData.vehicleStatus.available}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Currently Rented</span>
              <span className="stat-value rented">{reportData.vehicleStatus.rented}</span>
            </div>
          </div>
        </div>

        {/* Rental Status Overview */}
        <div className="report-card">
          <h3>📋 Rental Status Overview</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Total Rentals</span>
              <span className="stat-value">{reportData.rentalStatus.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pending</span>
              <span className="stat-value pending">{reportData.rentalStatus.pending}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Approved</span>
              <span className="stat-value approved">{reportData.rentalStatus.approved}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Active</span>
              <span className="stat-value active">{reportData.rentalStatus.active}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Completed</span>
              <span className="stat-value completed">{reportData.rentalStatus.completed}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Cancelled</span>
              <span className="stat-value cancelled">{reportData.rentalStatus.cancelled}</span>
            </div>
          </div>
        </div>

        {/* Vehicle Types Distribution */}
        <div className="report-card">
          <h3>📊 Vehicle Types Distribution</h3>
          <div className="chart-placeholder">
            <div className="pie-chart">
              {Object.entries(reportData.vehicleTypes).map(([type, count]) => (
                <div key={type} className="pie-segment">
                  <span className="segment-label">{type}</span>
                  <span className="segment-value">{count}</span>
                </div>
              ))}
            </div>
            <p className="chart-note">Pie chart visualization would be implemented with Chart.js</p>
          </div>
        </div>

        {/* Monthly Bookings */}
        <div className="report-card">
          <h3>📈 Monthly Bookings (Last 6 Months)</h3>
          <div className="chart-container">
            <Bar
              data={{
                labels: Object.keys(reportData.monthlyBookings),
                datasets: [{
                  label: 'Bookings',
                  data: Object.values(reportData.monthlyBookings),
                  backgroundColor: 'rgba(54, 162, 235, 0.6)',
                  borderColor: 'rgba(54, 162, 235, 1)',
                  borderWidth: 1
                }]
              }}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top',
                  },
                  title: {
                    display: true,
                    text: 'Monthly Vehicle Bookings'
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
