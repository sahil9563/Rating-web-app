const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const { authenticateToken, authorizeRoles } = require('./middleware/auth');

// Import controllers
const authController = require('./controllers/auth');
const adminController = require('./controllers/admin');
const userController = require('./controllers/user');
const storeOwnerController = require('./controllers/storeOwner');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);

// Protected routes
app.use('/api', authenticateToken);

// Auth routes
app.put('/api/auth/password', authController.updatePassword);

// Admin routes
app.get('/api/admin/dashboard', authorizeRoles('ADMIN'), adminController.getDashboardStats);
app.post('/api/admin/users', authorizeRoles('ADMIN'), adminController.createUser);
app.post('/api/admin/stores', authorizeRoles('ADMIN'), adminController.createStore);
app.get('/api/admin/users', authorizeRoles('ADMIN'), adminController.getUsers);
app.get('/api/admin/stores', authorizeRoles('ADMIN'), adminController.getStores);
app.get('/api/admin/users/:id', authorizeRoles('ADMIN'), adminController.getUserDetails);

// User routes
app.get('/api/stores', authorizeRoles('USER'), userController.getStores);
app.post('/api/ratings', authorizeRoles('USER'), userController.submitRating);

// Store owner routes
app.get('/api/store/dashboard', authorizeRoles('STORE_OWNER'), storeOwnerController.getStoreDashboard);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Database sync and server start
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');

    await sequelize.sync({ alter: true });
    console.log('Database synchronized');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

startServer();
