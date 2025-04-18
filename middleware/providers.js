const { body, check, validationResult } = require('express-validator');

const validateProvider = [
  body('name').notEmpty().withMessage('Provider name is required'),
  body('contacts').isArray().withMessage('Contacts must be a JSON array'),
  body('contacts.*.type')
    .isIn(['email', 'phone'])
    .withMessage("Contact type must be 'email' or 'phone'"),
  body('contacts.*.value')
    .notEmpty()
    .withMessage('Each contact must have a value'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('state').notEmpty().withMessage('State is required'),
  body('zip_code').notEmpty().withMessage('Zip code is required'),
  body('country').notEmpty().withMessage('Country is required'),
  body('category_id').isInt().withMessage('Category ID must be an integer'),
  body('status')
    .isIn(['active', 'inactive', 'pending'])
    .withMessage("Status must be 'active', 'inactive', or 'pending'"),
];
const statusUpdateValidation = [
  body('status')
    .notEmpty()
    .isIn(['active', 'inactive', 'pending'])
    .withMessage('Status must be active, inactive, or pending'),
];

// Provider login validation
const providerLoginValidation = [
  check('identifier')
    .not()
    .isEmpty()
    .withMessage('Identifier (email, phone, or store name) is required'),

  check('password')
    .not()
    .isEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),

  // Validate the request
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

// Middleware to determine identifier type
const identifyProviderType = (req, res, next) => {
  const { identifier } = req.body;

  // Check if it's an email (contains @ and .)
  if (identifier.includes('@') && identifier.includes('.')) {
    req.identifierType = 'email';
  }
  // Check if it's a phone number (only digits, possibly with +)
  else if (/^[\d\+\-\(\) ]+$/.test(identifier)) {
    req.identifierType = 'phone';
  }
  // Otherwise assume it's a company name
  else {
    req.identifierType = 'company_name';
  }

  next();
};

module.exports = {
  validateProvider,
  statusUpdateValidation,
  providerLoginValidation,
  identifyProviderType,
};
