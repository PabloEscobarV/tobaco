const express = require('express');
const router = express.Router();
const barController = require('../controllers/barController');

router.get('/', barController.getAllBars);
router.post('/', barController.createBar);
router.get('/:id/flavors', barController.getFlavors);
router.post('/:id/flavors', barController.addFlavor);

module.exports = router;
