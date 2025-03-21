const express = require('express');
const router = express.Router();
const controller = require('./controller');

router.post('', controller.createPermission);
router.get('', controller.getPermissions);
router.get('/:id', controller.getPermissionById);
router.put('/:id', controller.updatePermission);
router.delete('/:id', controller.deletePermission);




module.exports = router;