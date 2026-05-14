import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [sortConfig, setSortConfig] = useState({
    sortBy: 'name',
    sortOrder: 'ASC',
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newStore, setNewStore] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });

  useEffect(() => {
    fetchStores();
    fetchUsers();
  }, [filters, sortConfig]);

  const fetchStores = async () => {
    try {
      const params = { ...filters, ...sortConfig };
      const response = await axios.get('/api/admin/stores', { params });
      setStores(response.data.stores);
    } catch (error) {
      setError('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users', {
        params: { role: 'STORE_OWNER' },
      });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Failed to load store owners');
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

  const handleCreateStore = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/stores', newStore);
      setShowCreateForm(false);
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create store');
    }
  };

  if (loading) return <div>Loading stores...</div>;

  return (
    <div className="store-management">
      <h2>Store Management</h2>

      <div className="filters">
        <input
          type="text"
          name="name"
          placeholder="Filter by name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="email"
          placeholder="Filter by email"
          value={filters.email}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="address"
          placeholder="Filter by address"
          value={filters.address}
          onChange={handleFilterChange}
        />
      </div>

      <button onClick={() => setShowCreateForm(!showCreateForm)}>
        {showCreateForm ? 'Cancel' : 'Create New Store'}
      </button>

      {showCreateForm && (
        <form onSubmit={handleCreateStore} className="create-form">
          <input
            type="text"
            placeholder="Store Name"
            value={newStore.name}
            onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Store Email"
            value={newStore.email}
            onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
            required
          />
          <textarea
            placeholder="Store Address"
            value={newStore.address}
            onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
            required
          />
          <select
            value={newStore.ownerId}
            onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })}
            required
          >
            <option value="">Select Store Owner</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          <button type="submit">Create Store</button>
        </form>
      )}

      {error && <div className="error-message">{error}</div>}

      <table className="data-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('name')}>
              Name {sortConfig.sortBy === 'name' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('email')}>
              Email {sortConfig.sortBy === 'email' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('address')}>
              Address {sortConfig.sortBy === 'address' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
            </th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {stores.map((store) => (
            <tr key={store.id}>
              <td>{store.name}</td>
              <td>{store.email}</td>
              <td>{store.address}</td>
              <td>{store.rating || 'No ratings'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StoreManagement;
