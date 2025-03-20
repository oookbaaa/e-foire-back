const express = require('express');
const router = express.Router();

router.use('/file', require('../files_management/fileUpload'));
router.use('/common', require('../app/common/routes'));
router.use('/auth', require('../app/auth/routes'));
router.use('/users', require('../app/users/routes'));

module.exports = router;
