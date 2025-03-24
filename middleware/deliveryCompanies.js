const { body } = require('express-validator');

// Validation middleware
const deliveryCompanyValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('contacts').isArray().withMessage('Contacts must be an array'),
  body('contacts.*.type').notEmpty().withMessage('Contact type is required'),
  body('contacts.*.value').notEmpty().withMessage('Contact value is required'),
  body('phone').optional().isString(),
  body('address').optional().isString(),
  body('city').optional().isString(),
  body('state').optional().isString(),
  body('zip_code').optional().isString(),
  body('country').optional().isString(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'pending'])
    .withMessage('Status must be active, inactive, or pending'),
];

const updateDeliveryCompanyValidation = [
  body('name')
    .optional()
    .notEmpty()
    .withMessage('Name is required if provided'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Valid email is required if provided'),
  body('contacts')
    .optional()
    .isArray()
    .withMessage('Contacts must be an array if provided'),
  body('contacts.*.type')
    .optional()
    .notEmpty()
    .withMessage('Contact type is required if provided'),
  body('contacts.*.value')
    .optional()
    .notEmpty()
    .withMessage('Contact value is required if provided'),
  body('phone').optional().isString(),
  body('address').optional().isString(),
  body('city').optional().isString(),
  body('state').optional().isString(),
  body('zip_code').optional().isString(),
  body('country').optional().isString(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'pending'])
    .withMessage('Status must be active, inactive, or pending'),
];

const statusUpdateValidation = [
  body('status')
    .notEmpty()
    .isIn(['active', 'inactive', 'pending'])
    .withMessage('Status must be active, inactive, or pending'),
];

module.exports = {
  deliveryCompanyValidation,
  updateDeliveryCompanyValidation,
  statusUpdateValidation,
};
