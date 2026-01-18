const { Order, User } = require('../models');

exports.createOrder = async (req, res) => {
  try {
    const { clientId, barId, mix } = req.body;
    const order = await Order.create({ clientId, barId, mix });
    
    // Fetch order with associations
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [{ model: User, as: 'client', attributes: ['id', 'username'] }]
    });

    // Notify Hookah Masters in that bar
    req.io.to(barId.toString()).emit('new_order', orderWithDetails);
    
    res.status(201).json(orderWithDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrdersForBar = async (req, res) => {
  try {
    const { barId } = req.params;
    const orders = await Order.findAll({
      where: { barId },
      include: [{ model: User, as: 'client', attributes: ['id', 'username'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrdersForClient = async (req, res) => {
  try {
    const { clientId } = req.params;
    const orders = await Order.findAll({
      where: { clientId },
      include: [{ model: User, as: 'client', attributes: ['id', 'username'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    order.status = status;
    await order.save();
    
    // Notify Client
    req.io.emit(`order_status_${order.id}`, order);

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.offerMix = async (req, res) => {
  try {
    // Hookah master proposes a mix
    const { clientId, mixDetails, barId } = req.body;
    
    req.io.emit(`proposal_${clientId}`, {
      barId,
      mix: mixDetails,
      message: 'Hookah Master suggests this mix for you'
    });

    res.json({ message: 'Offer sent' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
