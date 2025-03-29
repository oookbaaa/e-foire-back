const model = require('./model');


const createRole = async (req, res) => {
    const {name, description, permissions} = req.body;
    const created_by = req.user ? req.user.userId : null;

    if (!name || !permissions || !Array.isArray(permissions)) {
        return res.status(400).json({message: "Nom et permissions requis."});
    }
    const checkRole = await model.getRoleByName(name);
    if (checkRole) {
        return res.status(400).json({message: "Role déja existant."});
    }

    try {
        const role = await model.createRole(name, description, permissions, created_by);
        res.status(201).json({
            message: "role was created successfully",
            data: role
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};
const getRoles = async (req, res) => {
    try {
        const roles = await model.getRoles();
        res.json({
            count : roles.length,
            data : roles
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const getRoleById = async (req, res) => {
    const {id} = req.params;

    try {
        const role = await model.getRoleById(id);
        if (!role) {
            return res.status(404).json({message: `Role with ID ${id} not found`});
        }
        res.json(role);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const updateRole = async (req, res) => {
    const {id} = req.params;
    const {name, description, permissions} = req.body;
    const updated_by = req.user ? req.user.userId : null;

    if (!name || !permissions || !Array.isArray(permissions)) {
        return res.status(400).json({message: "Nom et permissions requis."});
    }
    const checkRole = await model.getRoleByName(name);
    if (checkRole && checkRole.id !== parseInt(id, 10)) {
        return res.status(400).json({message: "Role déja existant."});
    }

    try {
        const role = await model.updateRole(id, name, description, permissions, updated_by);

        if (!role) {
            return res.status(404).json({message: `Role with ID ${id} not found`});
        }
        res.status(201).json({
            message: "role was updated successfully",
            data: role
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};
const deleteRole = async (req, res) => {
    const {id} = req.params;

    try {
        const result = await model.deleteRole(id);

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
    createRole,
    getRoles,
    getRoleById,
    updateRole,
    deleteRole
}