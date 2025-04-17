const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../../middleware/auth');

// Get provider contacts
router.get('/step1/:providerId', controller.getProviderContacts);

// Create new provider
router.post('/step1', controller.updateProviderContacts);

// Update provider contacts
router.patch('/step1/:providerId', controller.updateProviderContacts);

// Verify email code
router.post('/verify-email/:providerId', controller.verifyEmailCode);

// Get shop details
router.get('/step2/:providerId', controller.getShopDetails);

// Update shop details
router.patch('/step2/:providerId', controller.updateShopDetails);

// Update theme selection
router.patch('/step4/:providerId', controller.updateThemeSelection);

// Get theme selection
router.get('/step4/:providerId', controller.getThemeSelection);

module.exports = router;

