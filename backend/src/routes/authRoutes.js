const express = require('express');
const router = express.router ? express.Router() : express.Router;
const authController = require('../controllers/authController');

const r = express.Router();

r.post('/register', authController.register);
r.post('/login', authController.login);

module.exports = r;
