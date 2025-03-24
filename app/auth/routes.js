const express = require('express');
const router = express.Router();
const authController = require('./controller');
const { signupValidation, loginValidation } = require('../../middleware/users');
const auth = require('../../middleware/auth');
// Authentication routes
router.post('/signup', signupValidation, authController.signup);
router.post('/login', loginValidation, authController.login);
router.post('/logout', auth, authController.logout);

module.exports = router;
