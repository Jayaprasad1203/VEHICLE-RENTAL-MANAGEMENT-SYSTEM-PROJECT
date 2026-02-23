import React, { useState, useEffect } from 'react'; 
import { useNavigate, Link, useLocation } from 'react-router-dom'; 
import { authAPI } from '../services/api'; 

const Login = ({ onLogin }) => { 
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '', 
    role: 'USER'  // Added role to initial state
  }); 
  const [error, setError] = useState(''); 
  const [loading, setLoading] = useState(false); 
  const navigate = useNavigate(); 
  const location = useLocation(); 

  const from = location.state?.from?.pathname || '/'; 

  useEffect(() => { 
    const token = localStorage.getItem('token'); 
    if (token) { 
      navigate(from, { replace: true }); 
    } 
  }, [navigate, from]); 

  useEffect(() => { 
    if (formData.role === 'ADMIN') { 
      setFormData(prev => ({ 
        ...prev, 
        email: 'admin@admin.com', 
        password: 'admin' 
      })); 
    } else { 
      setFormData(prev => ({ 
        ...prev, 
        email: '', 
        password: '' 
      })); 
    } 
  }, [formData.role]); 

  const handleChange = (e) => { 
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    }); 
  }; 

  const handleSubmit = async (e) => { 
    e.preventDefault(); 
    setLoading(true); 
    setError(''); 

    try { 
      const response = await authAPI.login(formData); 
      localStorage.setItem('token', response.token); 
      onLogin(response.user); 
      // Redirect based on user role 
      if (response.user.role === 'ADMIN') { 
        navigate('/', { replace: true }); 
      } else { 
        navigate('/user-dashboard', { replace: true }); 
      } 
    } catch (err) { 
      setError(err.message || 'Login failed. Please try again.'); 
    } finally { 
      setLoading(false); 
    } 
  }; 

  // Inline CSS objects
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      minWidth: '100vw',
      backgroundImage: 'url("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTH_hnfv5hY_jN6_x6ykz07F02nmogIa7Crdg&s")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      margin: 0,
      padding: 0,
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'auto'
    },
    containerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.3)'
    },
    formWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%',
      padding: '20px',
      boxSizing: 'border-box'
    },
    form: {
      background: 'rgba(255, 255, 255, 0.95)',
      padding: '40px',
      borderRadius: '10px',
      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.2)',
      width: '100%',
      maxWidth: '400px',
      position: 'relative',
      zIndex: 1,
      backdropFilter: 'blur(10px)'
    },
    header: {
      textAlign: 'center',
      marginBottom: '30px'
    },
    carIcon: {
      fontSize: '48px',
      display: 'block',
      marginBottom: '10px'
    },
    title: {
      color: '#333',
      fontSize: '28px',
      fontWeight: '600',
      margin: 0
    },
    formGroup: {
      marginBottom: '20px'
    },
    label: {
      display: 'block',
      marginBottom: '5px',
      color: '#555',
      fontWeight: '500'
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      border: '2px solid #e1e5e9',
      borderRadius: '5px',
      fontSize: '16px',
      transition: 'border-color 0.3s ease',
      boxSizing: 'border-box',
      backgroundColor: 'white'
    },
    inputFocus: {
      outline: 'none',
      borderColor: '#667eea'
    },
    button: {
      width: '100%',
      padding: '12px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
    },
    buttonHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 5px 15px rgba(102, 126, 234, 0.4)'
    },
    buttonDisabled: {
      opacity: '0.7',
      cursor: 'not-allowed'
    },
    error: {
      background: '#fee',
      color: '#c33',
      padding: '10px',
      borderRadius: '5px',
      marginBottom: '20px',
      border: '1px solid #fcc'
    },
    signupLink: {
      textAlign: 'center',
      marginTop: '20px',
      color: '#666'
    },
    signupLinkAnchor: {
      color: '#667eea',
      textDecoration: 'none',
      fontWeight: '500'
    },
    signupLinkAnchorHover: {
      textDecoration: 'underline'
    },
    dualSwitch: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: '#f0f0f0',
      borderRadius: '25px',
      padding: '5px',
      width: '100%',
      maxWidth: '200px',
      margin: '0 auto',
      boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1)'
    },
    switchOption: {
      flex: '1',
      textAlign: 'center',
      padding: '10px 20px',
      borderRadius: '20px',
      cursor: 'pointer',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      userSelect: 'none'
    },
    switchOptionActive: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      transform: 'scale(1.05)',
      boxShadow: '0 4px 8px rgba(102, 126, 234, 0.3)'
    },
    switchOptionInactive: {
      color: '#999',
      opacity: '0.6',
      transform: 'scale(0.95)'
    },
    switchOptionHover: {
      opacity: '1',
      transform: 'scale(1.02)'
    }
  };

  return ( 
    <div style={styles.container}>
      <div style={styles.containerOverlay}></div>
      <div style={styles.formWrapper}>
        <div style={styles.form}>
          <div style={styles.header}>
            <span style={styles.carIcon}>🚗</span>
            <h2 style={styles.title}>Login to Vehicle Rental</h2>
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label htmlFor="email" style={styles.label}>Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = styles.inputFocus.borderColor}
                onBlur={(e) => e.target.style.borderColor = styles.input.border}
              />
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="password" style={styles.label}>Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = styles.inputFocus.borderColor}
                onBlur={(e) => e.target.style.borderColor = styles.input.border}
              />
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="role" style={styles.label}>Login as</label>
              <div style={styles.dualSwitch}>
                <div
                  style={{
                    ...styles.switchOption,
                    ...(formData.role === 'USER' ? styles.switchOptionActive : styles.switchOptionInactive)
                  }}
                  onClick={() => setFormData({ ...formData, role: 'USER' })}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = styles.switchOptionHover.opacity}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = formData.role === 'USER' ? '1' : styles.switchOptionInactive.opacity}
                >
                  User
                </div>
                <div
                  style={{
                    ...styles.switchOption,
                    ...(formData.role === 'ADMIN' ? styles.switchOptionActive : styles.switchOptionInactive)
                  }}
                  onClick={() => setFormData({ ...formData, role: 'ADMIN' })}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = styles.switchOptionHover.opacity}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = formData.role === 'ADMIN' ? '1' : styles.switchOptionInactive.opacity}
                >
                  Admin
                </div>
              </div>
            </div>
            <button 
              type="submit" 
              style={{
                ...styles.button,
                ...(loading ? styles.buttonDisabled : {})
              }}
              disabled={loading}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.transform = styles.buttonHover.transform, e.currentTarget.style.boxShadow = styles.buttonHover.boxShadow)}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.transform = 'none', e.currentTarget.style.boxShadow = 'none')}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <p style={styles.signupLink}>
            Don't have an account? <Link to="/signup" style={styles.signupLinkAnchor}>Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  ); 
}; 

export default Login;