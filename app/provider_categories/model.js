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

const getProviderCategories = async (filters = {}) => {
    try {
        let query = `SELECT id, name, ctime, utime
                       FROM provider_category`;
        const params = [];
        const conditions = [];

        if (filters.name) {
            params.push(`${filters.name}%`);
            conditions.push(`name ILIKE $${params.length}`);
        }
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        query += ' ORDER BY name ASC';
        const result = await executeQuery(query,params);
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

const getProviderCategoryByName = async (name) => {
    try {
        const query = `SELECT id, name, ctime, utime
                       FROM provider_category
                       WHERE name = $1`;
        const params = [name];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (e) {
        console.error("Error fetching provider category:", e);
        throw e;
    }
};

const deleteProviderCategory = async (id) => {
    try {
        const checkCategoryQuery = `SELECT *
                                FROM provider_category
                                WHERE id = $1`;
        const checkProviderResult = await executeQuery(checkCategoryQuery, [id]);
        if (checkProviderResult.length === 0) {
            return {status: 404, message: "Catégorie introuvable."};
        }
        const linkedProviders = await getProvidersByCategoryId(id);
        if (linkedProviders.length > 0) {
            return {status: 400, message: "Impossible de supprimer la catégorie, des fournisseurs y sont assignés."};
        }


        const query = `DELETE
                       FROM provider_category
                       WHERE id = $1 RETURNING id, name, ctime, utime`;
        const params = [id];
        const result = await executeQuery(query, params);
        return {status: 200, message: "Catégorie supprimée avec succès.", category: result[0]};

    } catch (e) {
        console.error("Error deleting provider category:", e);
        throw e;
    }
};

const getProvidersByCategoryId = async (categoryId) => {
    const query = "SELECT id FROM providers WHERE category_id = $1";
    return await executeQuery(query, [categoryId]);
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
    updateProviderCategory,
    getProviderCategoryByName
}

