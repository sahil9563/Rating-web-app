import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    address: '',
  });
  const [sortConfig, setSortConfig] = useState({
    sortBy: 'name',
    sortOrder: 'ASC',
  });
  const [ratingInputs, setRatingInputs] = useState({});

  useEffect(() => {
    fetchStores();
  }, [filters, sortConfig]);

  const fetchStores = async () => {
    try {
      const params = { ...filters, ...sortConfig };
      const response = await axios.get('/api/stores', { params });
      setStores(response.data.stores);
    } catch (error) {
      setError('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSort = (column) => {
    setSortConfig({
      sortBy: column,
      sortOrder: sortConfig.sortBy === column && sortConfig.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    });
  };

  const handleRatingChange = (storeId, rating) => {
    setRatingInputs({ ...ratingInputs, [storeId]: rating });
  };

  const submitRating = async (storeId) => {
    const rating = ratingInputs[storeId];
    if (!rating || rating < 1 || rating > 5) {
      alert('Please select a rating between 1 and 5');
      return;
    }

    try {
      await axios.post('/api/ratings', { storeId, rating });
      fetchStores(); // Refresh the list to show updated ratings
      setRatingInputs({ ...ratingInputs, [storeId]: undefined });
    } catch (error) {
      alert('Failed to submit rating');
    }
  };

  if (loading) return <div>Loading stores...</div>;

  return (
    <div className="store-list">
      <h2>Stores</h2>

      <div className="filters">
        <input
          type="text"
          name="name"
          placeholder="Search by name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="address"
          placeholder="Search by address"
          value={filters.address}
          onChange={handleFilterChange}
        />
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stores-grid">
        {stores.map((store) => (
          <div key={store.id} className="store-card">
            <h3>{store.name}</h3>
            <p><strong>Address:</strong> {store.address}</p>
            <p><strong>Overall Rating:</strong> {store.overallRating || 'No ratings'}</p>
            <p><strong>Your Rating:</strong> {store.userRating || 'Not rated'}</p>

            <div className="rating-section">
              <select
                value={ratingInputs[store.id] || ''}
                onChange={(e) => handleRatingChange(store.id, parseInt(e.target.value))}
              >
                <option value="">Rate this store</option>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} star{rating !== 1 ? 's' : ''}
                  </option>
                ))}
              </select>
              <button onClick={() => submitRating(store.id)}>
                {store.userRating ? 'Update Rating' : 'Submit Rating'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoreList;
