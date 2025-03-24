const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');
const {
  deliveryCompanyValidation,
  updateDeliveryCompanyValidation,
  statusUpdateValidation,
} = require('../../middleware/deliveryCompanies');
// Create a delivery company (admin only)
router.post(
  '/',
  auth,
  deliveryCompanyValidation,
  controller.createDeliveryCompany
);

// Get all delivery companies
router.get('/', auth, controller.getAllDeliveryCompanies);

// Get a delivery company by ID
router.get('/:id', auth, controller.getDeliveryCompanyById);

// Update a delivery company (admin)
router.put(
  '/:id',
  auth,
  updateDeliveryCompanyValidation,
  controller.updateDeliveryCompany
);

// Delete a delivery company (admin only)
router.delete('/:id', auth, controller.deleteDeliveryCompany);

// accept or reject delivery company status (admin only)
router.patch(
  '/:id/status',
  auth,
  isSuperAdmin,
  statusUpdateValidation,
  controller.updateDeliveryCompanyStatus
);

module.exports = router;
