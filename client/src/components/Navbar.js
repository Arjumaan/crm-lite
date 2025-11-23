import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav style={{ padding: '10px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Link to="/dashboard" style={{ marginRight: '20px', textDecoration: 'none', color: '#007bff' }}>Dashboard</Link>
          <Link to="/clients" style={{ marginRight: '20px', textDecoration: 'none', color: '#007bff' }}>Clients</Link>
          <Link to="/tasks" style={{ marginRight: '20px', textDecoration: 'none', color: '#007bff' }}>Tasks</Link>
          <Link to="/activities" style={{ textDecoration: 'none', color: '#007bff' }}>Activity Log</Link>
        </div>
        <button onClick={handleLogout} style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
