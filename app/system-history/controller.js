const model = require('./model');
// Création Log
const createLog = async (req, res) => {
    const {type, entity_id, action} = req.body;
    const created_by = req.user ? req.user.id : null; // Get User ID from request


    if (!type || !entity_id || !action) {
        return res.status(400).json({message: "type, entity_id et action sont requis."});
    }

    try {
        const log = await model.createLog(type, entity_id, action, created_by);
        res.status(201).json(log);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Server Error", error: error.message});
    }
};
// Consultation des logs
const getUserLogs = async (req, res) => {
    try {
        await model.getLogs('logs_users', res);
    } catch (error) {
        console.error("Erreur lors de la récupération des logs des utilisateurs:", error);
        res.status(500).json({error: "Erreur serveur"});
    }
};

const getRoleLogs = async (req, res) => {
    try {
        await model.getLogs('logs_roles', res);
    } catch (error) {
        console.error("Erreur lors de la récupération des logs des rôles:", error);
        res.status(500).json({error: "Erreur serveur"});
    }
};

const getPermissionLogs = async (req, res) => {
    try {
        await model.getLogs('logs_permissions', res);
    } catch (error) {
        console.error("Erreur lors de la récupération des logs des permissions:", error);
        res.status(500).json({error: "Erreur serveur"});
    }
};
const getModuleLogs = async (req, res) => {
    try {
        await model.getLogs('logs_system_modules', res);
    } catch (error) {
        console.error("Erreur lors de la récupération des logs des modules:", error);
        res.status(500).json({error: "Erreur serveur"});
    }
};

// Filtrage et Recherche
const getLogsByUser = async (req, res) => {
    try {
        const {user_id} = req.params;
        const logs = await model.getLogsByUser(user_id);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({message: "Server Error", error: error.message});
    }
}
const getLogsByRole = async (req, res) => {
    const {role_id} = req.params;
    try {
        const logs = await model.getLogsByRole(role_id);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const getLogsByPeriodAndModule = async (req, res) => {
    const {date_du, date_au, module} = req.params;
    try {
        const logs = await model.getLogsByPeriodAndModule(date_du, date_au, module);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

// Suppression
const deleteLogsByModule = async (req, res) => {
    const {module} = req.params;

    try {
        const result = await model.deleteLogsByModule(module);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

const deleteLogById = async (req, res) => {
    const {module_name, id} = req.params;

    try {
        const result = await model.deleteLogById(module_name, id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({message: "Erreur serveur", error: error.message});
    }
};

module.exports = {
    createLog,
    getUserLogs,
    getRoleLogs,
    getPermissionLogs,
    getModuleLogs,
    getLogsByUser,
    getLogsByRole,
    getLogsByPeriodAndModule,
    deleteLogsByModule,
    deleteLogById,
}