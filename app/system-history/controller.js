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

module.exports = {
    getUserLogs,
    getRoleLogs,
    getPermissionLogs,
    getModuleLogs,
}