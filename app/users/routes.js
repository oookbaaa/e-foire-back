const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');
const userController = require('./controller');
const {
    passwordUpdateValidation,
    roleValidation,
} = require('../../middleware/users');

// User management routes
router.get('/', auth, isSuperAdmin, userController.getAllUsers);
router.get('/:id', auth, userController.getUserById);
router.put('/:id', auth, userController.updateUser);
router.delete('/:id', auth, userController.deleteUser);

// Route pour l'inactivation d'un utilisateur
router.put(
    '/:id/inactivate',
    auth,
    isSuperAdmin,
    userController.inactivateUser
);

// Route pour l'activation d'un utilisateur
router.put('/:id/activate', auth, isSuperAdmin, userController.activateUser);
router.put('/:id/archive', auth, isSuperAdmin, userController.archiveUser);

// Password management
router.put(
    '/:id/password',
    auth,
    passwordUpdateValidation,
    userController.updatePassword
);

// Role management
router.post(
    '/:id/roles',
    auth,
    isSuperAdmin,
    roleValidation,
    userController.assignRole
);
router.delete(
    '/:id/roles',
    auth,
    isSuperAdmin,
    roleValidation,
    userController.removeRole
);

module.exports = router;


