const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HookahBar = sequelize.define('HookahBar', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  flavors: {
    type: DataTypes.JSONB, // Store flavors as JSON array
    defaultValue: []
  }
}, {
  tableName: 'hookah_bars',
  timestamps: true
});

module.exports = HookahBar;
