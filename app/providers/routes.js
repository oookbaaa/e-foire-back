const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperadmin = require('../../middleware/superadmin');
const {validateProvider, statusUpdateValidation} = require('../../middleware/providers');


router.post(
    '/:id',
    auth,
    isSuperadmin,
    validateProvider,
    controller.createProvider
);
router.get(
    '',
    auth,
    isSuperadmin,
    controller.getProviders
);
router.get(
    '/:id',
    auth,
    isSuperadmin,
    controller.getProviderById
);
router.put(
    '/:id',
    auth,
    isSuperadmin,
    validateProvider,
    controller.updateProvider
);
router.delete(
    '/:id',
    auth,
    isSuperadmin,
    controller.deleteProvider
);
router.patch(
    '/:id/status',
    auth,
    isSuperadmin,
    statusUpdateValidation,
    controller.updateProviderStatus
);

router.use('/store', require("./config-store/routes"));


module.exports = router;