const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperadmin = require('../../middleware/superadmin');
router.post('',
    auth,
    isSuperadmin,
    controller.createPermission
);
router.get(
    '',
    auth,
    isSuperadmin,
    controller.getPermissions);
router.get(
    '/:id',
    auth,
    isSuperadmin,
    controller.getPermissionById
);
router.get(
    '/role/:id',
    auth,
    isSuperadmin,
    controller.getPermisssionByRole
)
router.put(
    '/:id',
    auth,
    isSuperadmin,
    controller.updatePermission
);
router.delete(
    '/:id',
    auth,
    isSuperadmin,
    controller.deletePermission)
;


module.exports = router;