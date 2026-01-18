const sequelize = require('../config/database');
const User = require('./User');
const HookahBar = require('./HookahBar');
const Order = require('./Order');

// Define associations
User.belongsTo(HookahBar, { foreignKey: 'currentBarId', as: 'currentBar' });
HookahBar.hasMany(User, { foreignKey: 'currentBarId', as: 'masters' });

Order.belongsTo(User, { foreignKey: 'clientId', as: 'client' });
Order.belongsTo(HookahBar, { foreignKey: 'barId', as: 'bar' });

User.hasMany(Order, { foreignKey: 'clientId', as: 'orders' });
HookahBar.hasMany(Order, { foreignKey: 'barId', as: 'orders' });

module.exports = {
  sequelize,
  User,
  HookahBar,
  Order
};
