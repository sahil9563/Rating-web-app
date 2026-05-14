import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import StoreOwnerStats from '../components/StoreOwnerStats';
import PasswordUpdate from '../components/PasswordUpdate';

const StoreOwnerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Store Owner Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activeTab === 'password' ? 'active' : ''}
          onClick={() => setActiveTab('password')}
        >
          Update Password
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'dashboard' && <StoreOwnerStats />}
        {activeTab === 'password' && <PasswordUpdate />}
      </main>
    </div>
  );
};

export default StoreOwnerDashboard;
