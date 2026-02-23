import React from "react";
import { Link, useLocation } from "react-router-dom";

const Navigation = ({ activeTab, setActiveTab, onLogout, user }) => {
  const location = useLocation();

  const adminNavItems = [
    { id: "dashboard", label: "Dashboard", path: "/", icon: "📊" },
    { id: "admin-dashboard", label: "Booking Requests", path: "/admin-dashboard", icon: "📋" },
    { id: "vehicles", label: "Vehicles", path: "/vehicles", icon: "🚗" },
    { id: "active-rentals", label: "Active Rentals", path: "/active-rentals", icon: "📅" },
    { id: "rentals", label: "Rentals", path: "/rentals", icon: "📋" }
  ];

  const userNavItems = [
    { id: "vehicles", label: "Vehicles", path: "/vehicles", icon: "🚗" },
    { id: "profile", label: "Profile", path: "/profile", icon: "👤" }
  ];

  return (
    <nav className="navigation">
      <div className="nav-header">
        <h1 className="nav-title">
          <span className="nav-icon">🚗</span>
          Vehicle Rental Pro
        </h1>
      </div>
      
      <div className="nav-items">
        {(user?.role === 'ADMIN' ? adminNavItems : userNavItems).map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-item-icon">{item.icon}</span>
            <span className="nav-item-label">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="nav-footer">
        <div className="user-info">
          <div className="user-avatar">👤</div>
          <div className="user-details">
            <span className="user-name">{user ? user.name : 'Guest'}</span>
            {user && (
              <span className="user-role">
                {user.role === 'admin' ? '👑 Administrator' : '👤 User'}
              </span>
            )}
          </div>
        </div>
        {user && (
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
