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

module.exports = {
    getUserLogs,
    getRoleLogs,
    getPermissionsLogs,
    getModuleLogs
}