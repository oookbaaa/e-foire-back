const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');

router.post(
    '',
    auth,
    isSuperAdmin,
    controller.createRole
);
router.get(
    '',
    auth,
    isSuperAdmin,
    controller.getRoles
);
router.get(
    '/:id', auth,
    isSuperAdmin,
    controller.getRoleById
);
router.put(
    '/:id',
    auth,
    isSuperAdmin,
    controller.updateRole
);
router.delete(
    '/:id',
    auth,
    isSuperAdmin,
    controller.deleteRole
);

module.exports = router;
