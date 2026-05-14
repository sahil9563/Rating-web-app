const { Store, Rating } = require('../models');

const getStores = async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC', name, address } = req.query;

  try {
    const where = {};
    if (name) where.name = { [Store.sequelize.Sequelize.Op.iLike]: `%${name}%` };
    if (address) where.address = { [Store.sequelize.Sequelize.Op.iLike]: `%${address}%` };

    const stores = await Store.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: ['id', 'name', 'email', 'address'],
    });

    // Get ratings for each store and user's rating
    const storesWithRatings = await Promise.all(
      stores.rows.map(async (store) => {
        const allRatings = await Rating.findAll({ where: { storeId: store.id } });
        const userRating = await Rating.findOne({
          where: { storeId: store.id, userId: req.user.id },
        });

        const averageRating = allRatings.length > 0
          ? allRatings.reduce((sum, r) => sum + r.value, 0) / allRatings.length
          : 0;

        return {
          id: store.id,
          name: store.name,
          address: store.address,
          overallRating: parseFloat(averageRating.toFixed(1)),
          userRating: userRating ? userRating.value : null,
        };
      })
    );

    res.json({
      stores: storesWithRatings,
      total: stores.count,
      page: parseInt(page),
      totalPages: Math.ceil(stores.count / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const submitRating = async (req, res) => {
  const { storeId, rating } = req.body;

  if (!storeId || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Valid store ID and rating (1-5) are required' });
  }

  try {
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const existingRating = await Rating.findOne({
      where: { storeId, userId: req.user.id },
    });

    if (existingRating) {
      await existingRating.update({ value: rating });
      res.json({ message: 'Rating updated successfully' });
    } else {
      await Rating.create({
        storeId,
        userId: req.user.id,
        value: rating,
      });
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getStores,
  submitRating,
};
