const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const {
  validateProvider,
  statusUpdateValidation,
} = require('../../middleware/providers');

// Provider routes (only require provider authentication)
router.use('/store', auth, require('./config-store/routes'));
router.use('/products', auth, require('./products/routes'));

// Admin routes for managing providers (these require superadmin)
router.post('/:id', auth, validateProvider, controller.createProvider);
router.get('', auth, controller.getProviders);
router.get('/:id', auth, controller.getProviderById);
router.put('/:id', auth, validateProvider, controller.updateProvider);
router.delete('/:id', auth, controller.deleteProvider);
router.patch(
  '/:id/status',
  auth,
  statusUpdateValidation,
  controller.updateProviderStatus
);

module.exports = router;
