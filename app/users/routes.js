const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const isSuperAdmin = require('../../middleware/superadmin');
const userController = require('./controller');
const {
    passwordUpdateValidation,
    roleValidation,
    createUserValidation
} = require('../../middleware/users');

// User management routes
router.post('/' , auth, isSuperAdmin, createUserValidation, userController.createUser);
router.get('/', auth, isSuperAdmin, userController.getAllUsers);
// Route Pour filtrer les utilisateurs
router.get('/filter',
    auth,
    isSuperAdmin,
    userController.filterUsers
);
router.get('/:id', auth, userController.getUserById);
router.put('/:id', auth, userController.updateUser);
router.delete('/:id', auth, userController.deleteUser);

// Route pour modifier le statut d'un utilisateur
router.patch(
    '/:id/status',
    auth,
    isSuperAdmin,
    userController.updateUserStatus
);

// Route pour archiver un utilisateur
router.put(
    '/:id/archive',
    auth,
    isSuperAdmin,
    userController.archiveUser
);

// Route pour restaurer un utilisateur archivé
router.put(
    '/:id/unarchive',
    auth,
    isSuperAdmin,
    userController.unarchiveUser
);

// Route pour l'inactivation d'un utilisateur
router.put(
    '/:id/inactivate',
    auth,
    isSuperAdmin,
    userController.inactivateUser
);

// Route pour l'activation d'un utilisateur
router.put(
    '/:id/activate',
    auth,
    isSuperAdmin,
    userController.activateUser);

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
