const model = require('./model');


const getUserLogs = async (request , response) =>{
    console.log("Loading User Logs .  .  .  .")
    try {
        return response.status(200).json(await model.getUserLogs())
    } catch (error) {
        console.error("Error fetching user logs:", error);
        response.status(500).json({ error: error.message });
    }
}

const getRoleLogs = async (request , response) =>{
    console.log("Loading Role Logs .  .  .  .")
    try {
        return response.status(200).json(await model.getRoleLogs())
    } catch (error) {
        console.error("Error fetching role logs:", error);
        response.status(500).json({ error: error.message });
    }
}

const getPermissionLogs = async (request , response) =>{
    console.log("Loading Permission Logs .  .  .  .")
    try {
        return response.status(200).json(await model.getPermissionsLogs())
    } catch (error) {
        console.error("Error fetching permission logs:", error);
        response.status(500).json({ error: error.message });
    }
}

const getModuleLogs = async (request , response) =>{
    console.log("Loading Permission Logs .  .  .  .")
    try {
        return response.status(200).json(await model.getModuleLogs())
    } catch (error) {
        console.error("Error fetching module logs:", error);
        response.status(500).json({ error: error.message });
    }
}

const getLogsByUser = async(req , res) =>{
    try {
        const { user_id } = req.params;
        const logs = await model.getLogsByUser(user_id);
        res.status(200).json(logs);
    }catch (error){
        res.status(500).json({message : "Server Error" , error : error.message});
    }
}
const getLogsByRole = async (req, res) => {
    const { role_id } = req.params;
    try {
        const logs = await model.getLogsByRole(role_id);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getLogsByPeriodAndModule = async (req, res) => {
    const { date_du, date_au, module } = req.params;
    try {
        const logs = await model.getLogsByPeriodAndModule(date_du, date_au, module);
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

module.exports = {
    getUserLogs,
    getRoleLogs,
    getPermissionLogs,
    getModuleLogs,
    getLogsByUser,
    getLogsByRole,
    getLogsByPeriodAndModule
}