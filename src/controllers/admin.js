const { User, Store, Rating } = require('../models');
const { validateRegistrationInput } = require('../utils/validators');
const bcrypt = require('bcryptjs');

const getDashboardStats = async (req, res) => {
  try {
    const [userCount] = await User.sequelize.query('SELECT COUNT(*) as count FROM users');
    const [storeCount] = await Store.sequelize.query('SELECT COUNT(*) as count FROM stores');
    const [ratingCount] = await Rating.sequelize.query('SELECT COUNT(*) as count FROM ratings');

    res.json({
      totalUsers: parseInt(userCount[0].count),
      totalStores: parseInt(storeCount[0].count),
      totalRatings: parseInt(ratingCount[0].count),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  const errors = validateRegistrationInput({ name, email, password, address });

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  if (!['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      address: address.trim(),
      role,
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  if (!name || !email || !address || !ownerId) {
    return res.status(400).json({ error: 'Name, email, address, and owner ID are required' });
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  try {
    const owner = await User.findByPk(ownerId);
    if (!owner || owner.role !== 'STORE_OWNER') {
      return res.status(400).json({ error: 'Invalid store owner' });
    }

    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(400).json({ error: 'Email already registered for a store' });
    }

    const store = await Store.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      address: address.trim(),
      ownerId,
    });

    res.status(201).json({
      message: 'Store created successfully',
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUsers = async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC', name, email, address, role } = req.query;

  try {
    const where = {};
    if (name) where.name = { [User.sequelize.Sequelize.Op.iLike]: `%${name}%` };
    if (email) where.email = { [User.sequelize.Sequelize.Op.iLike]: `%${email}%` };
    if (address) where.address = { [User.sequelize.Sequelize.Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const users = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: ['id', 'name', 'email', 'address', 'role'],
    });

    res.json({
      users: users.rows,
      total: users.count,
      page: parseInt(page),
      totalPages: Math.ceil(users.count / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getStores = async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC', name, email, address } = req.query;

  try {
    const where = {};
    if (name) where.name = { [Store.sequelize.Sequelize.Op.iLike]: `%${name}%` };
    if (email) where.email = { [Store.sequelize.Sequelize.Op.iLike]: `%${email}%` };
    if (address) where.address = { [Store.sequelize.Sequelize.Op.iLike]: `%${address}%` };

    const stores = await Store.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: ['id', 'name', 'email', 'address'],
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [],
        },
      ],
    });

    // Calculate average rating for each store
    const storesWithRating = await Promise.all(
      stores.rows.map(async (store) => {
        const ratings = await Rating.findAll({ where: { storeId: store.id } });
        const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length : 0;
        return {
          ...store.toJSON(),
          rating: parseFloat(averageRating.toFixed(1)),
        };
      })
    );

    res.json({
      stores: storesWithRating,
      total: stores.count,
      page: parseInt(page),
      totalPages: Math.ceil(stores.count / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUserDetails = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'address', 'role'],
      include: [
        {
          model: Store,
          as: 'ownedStore',
          attributes: ['id', 'name', 'email', 'address'],
          include: [
            {
              model: Rating,
              as: 'ratings',
              attributes: [],
            },
          ],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    };

    if (user.role === 'STORE_OWNER' && user.ownedStore) {
      const ratings = await Rating.findAll({ where: { storeId: user.ownedStore.id } });
      const averageRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length : 0;
      userData.store = {
        ...user.ownedStore.toJSON(),
        rating: parseFloat(averageRating.toFixed(1)),
      };
    }

    res.json(userData);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardStats,
  createUser,
  createStore,
  getUsers,
  getStores,
  getUserDetails,
};
