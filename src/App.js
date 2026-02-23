import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import VehicleList from "./components/VehicleList";
import RentalList from "./components/RentalList";
import Dashboard from "./components/Dashboard";
import Analysis from "./components/Analysis";
import Navigation from "./components/Navigation";
import Login from "./components/Login";
import Signup from "./components/Signup";
import UserProfile from "./components/UserProfile";
import VehicleBookingForm from "./components/VehicleBookingForm";
import ActiveRentals from "./components/ActiveRentals";
import AvailableVehicles from "./components/AvailableVehicles";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AdminReports from "./components/AdminReports";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from JWT token
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Call backend to validate token and get user data
          const response = await fetch('http://localhost:8080/api/auth/validate', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const userData = await response.json();
            setIsAuthenticated(true);
            setUser(userData);
          } else {
            // Token invalid, remove it
            localStorage.removeItem('token');
            setIsAuthenticated(false);
            setUser(null);
          }
        } catch (error) {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
          setUser(null);
        }
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const handleSignup = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh' 
    }}>Loading...</div>;
  }

  return (
    <Router>
      <div className="app-container">
        {isAuthenticated && (
          <Navigation 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            onLogout={handleLogout}
            user={user}
          />
        )}
        <main className="main-content">
          <Routes>
            {!isAuthenticated ? (
              <>
              <Route path="/login" element={<Login onLogin={handleLogin} />} />
              <Route path="/signup" element={<Signup onSignup={handleSignup} />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </>
          ) : (
            <>
              <Route path="/" element={user?.role === 'ADMIN' ? <Dashboard /> : <Navigate to="/user-dashboard" replace />} />
              <Route path="/user-dashboard" element={<UserDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/vehicles" element={<VehicleList />} />
              <Route path="/rentals" element={<RentalList />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/book-vehicle" element={<VehicleBookingForm />} />
              <Route path="/active-rentals" element={<ActiveRentals />} />
              <Route path="/available-vehicles" element={<AvailableVehicles />} />
              <Route path="/login" element={<Navigate to={user?.role === 'ADMIN' ? "/" : "/user-dashboard"} replace />} />
              <Route path="/signup" element={<Navigate to={user?.role === 'ADMIN' ? "/" : "/user-dashboard"} replace />} />
            </>
            )}
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
