import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-brand">Vessel Market Dashboard</Link>
      </div>
      <div className="navbar-right">
        {isAdmin && <Link to="/add-data">Add Data</Link>}
        <span className="badge">{user?.role === 'ADMIN' ? 'Admin' : 'Office User'}</span>
        <button className="link-button" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
