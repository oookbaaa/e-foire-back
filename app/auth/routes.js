const express = require('express');
const router = express.Router();
const authController = require('./controller');
const { signupValidation, loginValidation } = require('../../middleware/users');

// Authentication routes
router.post('/signup', signupValidation, authController.signup);
router.post('/login', loginValidation, authController.login);
router.post('/logout', authController.logout);

module.exports = router;
