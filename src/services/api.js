import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance with better timeout and error handling
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000, // 5 second timeout
});

// Request interceptor to add authorization and logging
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      error.message = 'Backend server is not running. Please start the backend service.';
    } else if (error.code === 'NETWORK_ERROR') {
      error.message = 'Network error. Please check your connection.';
    } else if (error.response) {
      // Server responded with error status
      error.message = `Server error: ${error.response.status} - ${error.response.statusText}`;
    } else if (error.request) {
      // Request was made but no response received
      error.message = 'No response from server. Backend might be down.';
    }
    
    return Promise.reject(error);
  }
);

// Enhanced API methods with better error handling
export const vehicleAPI = {
  getAllVehicles: () => api.get('/vehicles')
    .then(response => response.data)
    .catch(error => {
      console.error('Error fetching all vehicles:', error);
      throw error;
    }),
    
  getVehicleById: (id) => api.get(`/vehicles/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching vehicle ${id}:`, error);
      throw error;
    }),
    
  createVehicle: (vehicle) => api.post('/vehicles', vehicle)
    .then(response => response.data)
    .catch(error => {
      console.error('Error creating vehicle:', error);
      throw error;
    }),
    
  updateVehicle: (id, vehicle) => api.put(`/vehicles/${id}`, vehicle)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error updating vehicle ${id}:`, error);
      throw error;
    }),
    
  deleteVehicle: (id) => api.delete(`/vehicles/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error deleting vehicle ${id}:`, error);
      throw error;
    }),
    
  getVehiclesByType: (type) => api.get(`/vehicles/type/${type}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching vehicles by type ${type}:`, error);
      throw error;
    }),
    
  getVehiclesByStatus: (status) => api.get(`/vehicles/status/${status}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching vehicles by status ${status}:`, error);
      throw error;
    }),
    
  searchVehicles: (name) => api.get(`/vehicles/search?name=${name}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error searching vehicles for ${name}:`, error);
      throw error;
    }),
};

export const rentalAPI = {
  getAllRentals: () => api.get('/rentals')
    .then(response => response.data)
    .catch(error => {
      console.error('Error fetching all rentals:', error);
      throw error;
    }),
    
  getRentalById: (id) => api.get(`/rentals/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching rental ${id}:`, error);
      throw error;
    }),
    
  createRental: (rental) => api.post('/rentals', rental)
    .then(response => response.data)
    .catch(error => {
      console.error('Error creating rental:', error);
      throw error;
    }),
    
  updateRental: (id, rental) => api.put(`/rentals/${id}`, rental)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error updating rental ${id}:`, error);
      throw error;
    }),
    
  deleteRental: (id) => api.delete(`/rentals/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error deleting rental ${id}:`, error);
      throw error;
    }),
    
  completeRental: (id) => api.post(`/rentals/${id}/complete`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error completing rental ${id}:`, error);
      throw error;
    }),
    
  cancelRental: (id) => api.post(`/rentals/${id}/cancel`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error canceling rental ${id}:`, error);
      throw error;
    }),

  approveRental: (id) => api.post(`/rentals/${id}/approve`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error approving rental ${id}:`, error);
      throw error;
    }),

  updateRentalStatus: (id, status) => api.put(`/rentals/${id}/status`, { status })
    .then(response => response.data)
    .catch(error => {
      console.error(`Error updating rental ${id} status to ${status}:`, error);
      throw error;
    }),

  getRentalsByVehicleId: (vehicleId) => api.get(`/rentals/vehicle/${vehicleId}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching rentals for vehicle ${vehicleId}:`, error);
      throw error;
    }),
    
  getRentalsByCustomerEmail: (email) => api.get(`/rentals/customer/${email}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching rentals for customer ${email}:`, error);
      throw error;
    }),
    
  getRentalsByStatus: (status) => api.get(`/rentals/status/${status}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error fetching rentals by status ${status}:`, error);
      throw error;
    }),
    
  getActiveRentals: () => api.get('/rentals/active')
    .then(response => response.data)
    .catch(error => {
      console.error('Error fetching active rentals:', error);
      throw error;
    }),
};

// Auth API methods
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData)
    .then(response => response.data)
    .catch(error => {
      console.error('Error registering user:', error);
      throw error;
    }),

  login: (credentials) => api.post('/auth/login', credentials)
    .then(response => response.data)
    .catch(error => {
      console.error('Error logging in:', error);
      throw error;
    }),

  logout: () => api.post('/auth/logout')
    .then(response => response.data)
    .catch(error => {
      console.error('Error logging out:', error);
      throw error;
    }),

  getCurrentUser: () => api.get('/auth/me')
    .then(response => response.data)
    .catch(error => {
      console.error('Error fetching current user:', error);
      throw error;
    }),
};

// Utility function to check backend connectivity
export const checkBackendConnectivity = async () => {
  try {
    const response = await api.get('/health');
    return { connected: true, message: 'Backend is running' };
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      return { connected: false, message: 'Backend server is not running' };
    } else if (error.response) {
      return { connected: true, message: 'Backend responded with error' };
    } else {
      return { connected: false, message: 'Cannot connect to backend' };
    }
  }
};

export default api;
