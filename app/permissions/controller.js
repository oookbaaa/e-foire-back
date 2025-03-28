const model = require('./model');

const roleModel = require('../roles/model');
const createPermission = async (req, res) => {
    const {name, description} = req.body;
    const created_by = req.user ? req.user.userId : null;

    if (!name || !description) {
        return res.status(400).json({message: "Nom et description requis."});
    }
    const checkPermission = await model.getPermissionByName(name);
    if (checkPermission) {
        return res.status(400).json({message: "Permission déja existant."});
    }

    try {
        const permission = await model.createPermission(name, description, created_by);
        res.status(201).json({
            message: "Permission was created successfully",
            data: permission
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const getPermissions = async (req, res) => {
    try {
        const permissions = await model.getPermissions();
        res.status(200).json({
            count : permissions.length,
            data : permissions
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const getPermissionById = async (req, res) => {
    const {id} = req.params;

    try {
        const permission = await model.getPermissionById(id);
        if (!permission) {
            return res.status(404).json({message: `Permission with ID ${id} not found`});
        }
        res.json(permission);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const getPermisssionByRole = async (req, res) => {
    const {id} = req.params;

    try {
        const checkRole = await roleModel.getRoleById(id);
        if (!checkRole) {
            return res.status(404).json({message: `Role non trouvé`});
        }
        const permissions = await model.getPermissionsByRole(id);
        res.status(200).json({
            count : permissions.length,
            data : permissions
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};



const updatePermission = async (req, res) => {
    const {id} = req.params;
    const {name, description} = req.body;
    const updated_by = req.user ? req.user.userId : null;
    if (!name || !description) {
        return res.status(400).json({message: "Nom et description requis."});
    }
    const checkPermission = await model.getPermissionByName(name);
    if (checkPermission && checkPermission.id !== parseInt(id, 10)) {
        return res.status(400).json({message: "Permission déja existant."});
    }

    try {
        const permission = await model.updatePermission(id, name, description, updated_by);

        if (!permission) {
            return res.status(404).json({message: `Permission with ID ${id} not found`});
        }
        res.status(201).json({
            message: "Permission updated successfully",
            data: permission
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const deletePermission = async (req, res) => {
    const {id} = req.params;
    

    try {
        const result = await model.deletePermission(id);

        if (result.status === 404) {
            return res.status(404).json({message: result.message});
        }

        if (result.status === 400) {
            return res.status(400).json({message: result.message});
        }

        res.json({message: result.message});
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};


module.exports = {
    createPermission,
    getPermissions,
    getPermissionById,
    updatePermission,
    deletePermission,
    getPermisssionByRole
}