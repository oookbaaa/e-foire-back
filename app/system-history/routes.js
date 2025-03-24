const express = require('express');
const router = express.Router();
const controller = require('./controller');
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');


// Création Log
router.post('', controller.createLog);

// Consultation des Logs
router.get(
    '/users',
    auth,
    isSuperAdmin,
    controller.getUserLogs
)
router.get(
    '/roles',
    auth,
    isSuperAdmin,
    controller.getRoleLogs
)
router.get(
    '/permissions',
    auth,
    isSuperAdmin,
    controller.getPermissionLogs
);
router.get(
    '/modules', auth,
    isSuperAdmin,
    controller.getModuleLogs
);
// Filtrage et Recherche
router.get(
    '/users/:user_id'
    , auth,
    isSuperAdmin,
    controller.getLogsByUser
);
router.get(
    '/roles/:role_id',
    auth,
    isSuperAdmin,
    controller.getLogsByRole
);
router.get(
    '/filter/:date_du/:date_au/:module?',
    auth,
    isSuperAdmin,
    controller.getLogsByPeriodAndModule
);
// Suppression
router.delete(
    '/:module',
    auth,
    isSuperAdmin,
    controller.deleteLogsByModule
);
router.delete(
    '/:module_name/:id',
    auth,
    isSuperAdmin,
    controller.deleteLogById
);
module.exports = router;