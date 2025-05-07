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

// Product Categories Routes
router.get('/categories', controller.getProductCategories);
router.post('/:providerId/categories', controller.storeProviderCategories);
router.delete('/:providerId/categories/:categoryId', controller.deleteProviderCategory);

// Get provider's categories
router.get('/:providerId/categories', controller.getProviderCategories);

module.exports = router;

