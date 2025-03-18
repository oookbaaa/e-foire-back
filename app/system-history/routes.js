const express = require('express');
const router = express.Router();
const controller = require('./controller');


router.get('/users' , controller.getUserLogs)
router.get('/roles' , controller.getRoleLogs)
router.get('/permissions' , controller.getPermissionLogs)
router.get('/modules' , controller.getModuleLogs)
module.exports = router;