const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/', orderController.createOrder); // Client creates order
router.get('/bar/:barId', orderController.getOrdersForBar); // Master gets orders
router.get('/client/:clientId', orderController.getOrdersForClient); // Client gets their orders
router.put('/:id/status', orderController.updateOrderStatus); // Master updates status
router.post('/offer-mix', orderController.offerMix); // Master offers mix to client

module.exports = router;
