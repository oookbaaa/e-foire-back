const { executeQuery } = require('../../config/database');


const getUserLogs = async ()=>{
    const query = `SELECT * FROM logs_users ORDER BY timestamp DESC`;
    try {
        const result = await executeQuery(query);
        return result;
    } catch (error){
        console.log("Error Fetching User Logs : " , error);
        throw error;
    }
};

const getRoleLogs = async () => {
    const query = `SELECT * FROM logs_roles ORDER BY timestamp DESC`;
    try {
        const result = executeQuery(query);
        return result;
    } catch (error){
        console.log("Error Fetching Role Logs : ", error);
        throw error;
    }
}

const getPermissionsLogs = async () =>{
    const query = `SELECT * FROM logs_permissions ORDER BY timestamp DESC`;
    try {
        const result = executeQuery(query);
        return result;
    } catch (error){
        console.log("Error Fetching Permission Logs");
        throw error;
    }
}

const getModuleLogs = async () =>{
    const query = `SELECT * FROM logs_system_modules ORDER BY timestamp DESC`;
    try {
        const result = executeQuery(query);
        return result;
    } catch (error){
        console.log("Error Fetching Module Logs");
        throw error;
    }
}

const getLogsByUser = async (userId) => {
    const query = `SELECT * FROM logs_users WHERE user_id = $1 ORDER BY timestamp DESC`;
    try {
        return await executeQuery(query , [userId]);
    } catch (error){
        console.log("Error Fetching User Logs");
        throw error;
    }
}

const getLogsByRole = async (roleId) => {
    const query = `SELECT * FROM logs_roles WHERE role_id = $1 ORDER BY timestamp DESC`;
    try {
        return await executeQuery(query , [roleId]);
    }catch (error){
        console.log("Error Fetching Role Logs");
        throw error;
    }
}

const getLogsByPeriodAndModule = async (dateDu , dateAu , module = null) =>{
    try {
        let query = `SELECT * FROM logs_system_modules WHERE timestamp BETWEEN $1 AND $2`;
        params = [dateDu , dateAu];
        if (module){
            query += ` AND module_id = $3`;
            params.push(module);
        }
        query+= ` ORDER BY timestamp DESC`;
        return await executeQuery(query , params);
    } catch (error){
        console.log("Error Fetching Logs");
        throw error;
    }
}

module.exports = {
    getUserLogs,
    getRoleLogs,
    getPermissionsLogs,
    getModuleLogs,
    getLogsByUser,
    getLogsByRole,
    getLogsByPeriodAndModule,
}