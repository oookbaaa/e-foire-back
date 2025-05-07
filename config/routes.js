const express = require('express');
const router = express.Router();

router.use('/file', require('../files_management/fileUpload'));
router.use('/common', require('../app/common/routes'));
router.use('/auth', require('../app/auth/routes'));
router.use('/users', require('../app/users/routes'));
router.use('/logs', require('../app/system-history/routes'));
router.use('/roles', require('../app/roles/routes'));
router.use('/permissions', require('../app/permissions/routes'));
router.use(
  '/provider_categories',
  require('../app/provider_categories/routes')
);
router.use('/providers', require('../app/providers/routes'));
router.use('/delivery-companies', require('../app/delivery_companies/routes'));

module.exports = router;
