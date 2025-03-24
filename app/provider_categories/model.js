const {executeQuery} = require('../../config/database');
const {createLog} = require("../system-history/model");

const createProviderCategory = async (name) => {
    try {
        const query = `INSERT INTO provider_category (name)
                       VALUES ($1) RETURNING id, name, ctime, utime`;
        const params = [name];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (e) {
        console.error("Error creating provider category:", e);
        throw e;
    }
};

const getProviderCategories = async () => {
    try {
        const query = `SELECT id, name, ctime, utime
                       FROM provider_category`;
        const result = await executeQuery(query);
        return result;
    } catch (e) {
        console.error("Error fetching provider categories:", e);
        throw e;
    }
};
const getProviderCategoryById = async (id) => {
    try {
        const query = `SELECT id, name, ctime, utime
                       FROM provider_category
                       WHERE id = $1`;
        const params = [id];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (e) {
        console.error("Error fetching provider category:", e);
        throw e;
    }
};

const deleteProviderCategory = async (id) => {
    try {
        const query = `DELETE
                       FROM provider_category
                       WHERE id = $1 RETURNING id, name, ctime, utime`;
        const params = [id];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (e) {
        console.error("Error deleting provider category:", e);
        throw e;
    }
};

const updateProviderCategory = async (id, name) => {
    try {
        const query = `UPDATE provider_category
                       SET name  = $2,
                           utime = now()
                       WHERE id = $1 RETURNING id, name, ctime, utime`;
        const params = [id, name];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (e) {
        console.error("Error updating provider category:", e);
        throw e;
    }
};

module.exports = {
    createProviderCategory,
    getProviderCategories,
    getProviderCategoryById,
    deleteProviderCategory,
    updateProviderCategory
}

