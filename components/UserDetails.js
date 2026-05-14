import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const UserDetails = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    try {
      const response = await axios.get(`/api/admin/users/${id}`);
      setUser(response.data);
    } catch (error) {
      setError('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading user details...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div className="user-details">
      <h2>User Details</h2>
      <div className="user-info">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Address:</strong> {user.address}</p>
        <p><strong>Role:</strong> {user.role}</p>
        {user.store && (
          <div className="store-info">
            <h3>Store Information</h3>
            <p><strong>Store Name:</strong> {user.store.name}</p>
            <p><strong>Store Email:</strong> {user.store.email}</p>
            <p><strong>Store Address:</strong> {user.store.address}</p>
            <p><strong>Store Rating:</strong> {user.store.rating || 'No ratings'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetails;
