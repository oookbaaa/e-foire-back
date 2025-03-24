const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');

router.post(
    '',
    auth,
    isSuperAdmin,
    controller.createProviderCategory
);
router.get(
    '',
    controller.getProviderCategories,
    auth,
    isSuperAdmin
);
router.get(
    '/:id',
    auth,
    isSuperAdmin,
    controller.getProviderCategoryById
);
router.put('/:id',
    auth,
    isSuperAdmin,
    controller.updateProviderCategory
);
router.delete(
    '/:id',
    auth,
    isSuperAdmin,
    controller.deleteProviderCategory
);

module.exports = router;