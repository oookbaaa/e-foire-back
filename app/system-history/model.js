const {executeQuery} = require('../../config/database');


const createLog = async (type, entity_id, action, created_by) => {
    try {
        const tableMapping = {
            user: 'logs_users',
            role: 'logs_roles',
            permission: 'logs_permissions',
            module: 'logs_system_modules'
        };

        if (!tableMapping[type]) {
            throw new Error(`Type de log invalide : ${type}`);
        }

        const query = `INSERT INTO ${tableMapping[type]} (${type}_id, action, created_by)
                       VALUES ($1, $2, $3) RETURNING *`;
        const params = [entity_id, action, created_by];

        const result = await executeQuery(query, params);
        return result;
    } catch (error) {
        throw new Error(error);
    }
};
const getLogs = async (tableName, res) => {
    try {
        const query = `SELECT *
                       FROM ${tableName}
                       ORDER BY timestamp DESC`;
        const result = await executeQuery(query);
        res.json(result);
    } catch (error) {
        console.error("Erreur lors de la récupération des logs:", error);
        res.status(500).json({error: "Erreur serveur"});
    }
};

const getLogsByUser = async (userId) => {
    const query = `SELECT *
                   FROM logs_users
                   WHERE user_id = $1
                   ORDER BY timestamp DESC`;
    try {
        return await executeQuery(query, [userId]);
    } catch (error) {
        console.log("Error Fetching User Logs");
        throw error;
    }
}

const getLogsByRole = async (roleId) => {
    const query = `SELECT *
                   FROM logs_roles
                   WHERE role_id = $1
                   ORDER BY timestamp DESC`;
    try {
        return await executeQuery(query, [roleId]);
    } catch (error) {
        console.log("Error Fetching Role Logs");
        throw error;
    }
}

const getLogsByPeriodAndModule = async (dateDu, dateAu, module = null) => {
    try {
        let query = `SELECT *
                     FROM logs_system_modules
                     WHERE timestamp BETWEEN $1
                       AND $2`;
        params = [dateDu, dateAu];
        if (module) {
            query += ` AND module_id = $3`;
            params.push(module);
        }
        query += ` ORDER BY timestamp DESC`;
        return await executeQuery(query, params);
    } catch (error) {
        console.log("Error Fetching Logs");
        throw error;
    }
}

const deleteLogsByModule = async (module_name) => {
    try {
        const query = `DELETE
                       FROM logs_${module_name}`;
        await executeQuery(query);
        return {message: `Tous les logs du module 'logs_${module_name}' ont été supprimés.`};
    } catch (error) {
        throw new Error(`Erreur lors de la suppression des logs du module '${module_name}': ${error.message}`);
    }
};

const deleteLogById = async (module_name, id) => {
    try {
        const query = `DELETE
                       FROM logs_${module_name}
                       WHERE id = $1`;
        const result = await executeQuery(query, [id]);

        if (result.rowCount === 0) {
            throw new Error(`Aucun log trouvé avec l'ID ${id} dans le module '${module_name}'.`);
        }

        return {message: `Le log avec ID ${id} du module '${module_name}' a été supprimé.`};
    } catch (error) {
        throw new Error(`Erreur lors de la suppression du log: ${error.message}`);
    }
};

module.exports = {
    createLog,
    getLogs,
    getLogsByUser,
    getLogsByRole,
    getLogsByPeriodAndModule,
    deleteLogsByModule,
    deleteLogById,
}