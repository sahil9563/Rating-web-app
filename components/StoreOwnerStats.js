import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StoreOwnerStats = () => {
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const response = await axios.get('/api/store/dashboard');
      setStoreData(response.data);
    } catch (error) {
      setError('Failed to load store data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading store data...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!storeData) return <div>No store data available</div>;

  return (
    <div className="store-owner-stats">
      <h2>Store Dashboard</h2>

      <div className="store-info">
        <h3>{storeData.store.name}</h3>
        <p><strong>Email:</strong> {storeData.store.email}</p>
        <p><strong>Address:</strong> {storeData.store.address}</p>
        <p><strong>Average Rating:</strong> {storeData.store.averageRating || 'No ratings'}</p>
        <p><strong>Total Ratings:</strong> {storeData.totalRatings}</p>
      </div>

      <h3>Ratings from Users</h3>
      {storeData.ratings.length === 0 ? (
        <p>No ratings yet</p>
      ) : (
        <div className="ratings-list">
          {storeData.ratings.map((rating) => (
            <div key={rating.id} className="rating-item">
              <p><strong>User:</strong> {rating.user.name} ({rating.user.email})</p>
              <p><strong>Rating:</strong> {rating.value} star{rating.value !== 1 ? 's' : ''}</p>
              <p><strong>Date:</strong> {new Date(rating.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StoreOwnerStats;
