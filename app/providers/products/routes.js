const express = require('express');
const router = express.Router();
const ProductController = require('./controller');
const auth = require('../../../middleware/auth');

// Apply authentication middleware to all routes
router.use(auth);

// Get upload URL configuration
router.get('/upload-config', (req, res) => {
  res.json({
    uploadUrl: ProductController.getUploadUrl(),
  });
});

// Get provider's product categories
router.get('/categories', ProductController.getProviderProductCategories);

// Get product attributes by category
router.get(
  '/categories/:categoryId/attributes',
  ProductController.getProductAttributesByCategory
);

// Create new product
router.post('/', ProductController.createProduct);

// Update product
router.put('/:productId', ProductController.updateProduct);

// Delete product
router.delete('/:productId', ProductController.deleteProduct);

// Filter products
router.get('/', ProductController.filterProducts);

module.exports = router;
