import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Dashboard' },
    { path: '/expenses', label: 'Manage Expenses' },
    { path: '/reports', label: 'Reports' },
    { path: '/analytics', label: 'Analytics' }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" style={{ textDecoration: 'none', color: 'white' }}>
          <h1>Expense Tracker</h1>
        </Link>
        
        <div className="navbar-nav">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                textDecoration: 'none',
                color: location.pathname === link.path ? '#e0e0e0' : 'white',
                padding: '8px 12px',
                borderRadius: '4px',
                backgroundColor: location.pathname === link.path ? 'rgba(255,255,255,0.1)' : 'transparent',
                transition: 'all 0.2s'
              }}
            >
              {link.label}
            </Link>
          ))}
          
          <span style={{ margin: '0 15px', opacity: 0.8 }}>
            Welcome, {user?.username}!
          </span>
          <button onClick={logout}>Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
