const express = require('express');
const router = express.Router();
const controller = require('./controller');

// Création Log
router.post('', controller.createLog);

// Consultation des Logs
router.get('/users' , controller.getUserLogs)
router.get('/roles' , controller.getRoleLogs)
router.get('/permissions' , controller.getPermissionLogs)
router.get('/modules' , controller.getModuleLogs)
// Filtrage et Recherche
router.get('/users/:user_id' , controller.getLogsByUser)
router.get('/roles/:role_id' , controller.getLogsByRole)
router.get('/filter/:date_du/:date_au/:module?' , controller.getLogsByPeriodAndModule)
// Suppression
router.delete('/:module', controller.deleteLogsByModule);
router.delete('/:module_name/:id', controller.deleteLogById);
module.exports = router;