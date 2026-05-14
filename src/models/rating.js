const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Rating extends Model {}

Rating.init(
  {
    value: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },
  },
  {
    sequelize,
    modelName: 'Rating',
    tableName: 'ratings',
    timestamps: true,
    underscored: true,
  }
);

module.exports = Rating;
