const {executeQuery} = require('../../config/database');
const {createLog} = require("../system-history/model");


const createPermission = async (name, description, created_by) => {
    try {
        const query = `INSERT INTO permissions (name, description)
                       VALUES ($1, $2) RETURNING *`;
        const params = [name, description];
        const result = await executeQuery(query, params);
        const newPermission = result[0];

        await createLog('permission', newPermission.id, 'Permission created', created_by);
        return newPermission
    } catch (e) {
        console.error("Error creating permission:", e);
        throw e;
    }
};

const getPermissions = async () => {
    try {
        const query = `SELECT *
                       FROM permissions`;
        return await executeQuery(query);
    } catch (error) {
        console.error("Error fetching permissions :", error);
        throw error;
    }
};

const getPermissionById = async (id) => {
    try {
        const query = `
            SELECT p.id,
                   p.name,
                   p.description,
                   COALESCE(
                           JSON_AGG(
                                   JSON_BUILD_OBJECT(
                                           'id', r.id,
                                           'name', r.name,
                                           'description', r.description
                                   )
                           ) FILTER(WHERE r.id IS NOT NULL), '[]'
                   ) AS roles
            FROM permissions p
                     LEFT JOIN role_permissions rp ON p.id = rp.permission_id
                     LEFT JOIN roles r ON rp.role_id = r.id
            WHERE p.id = $1
            GROUP BY p.id`;
        const params = [id];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (error) {
        console.error("Error fetching permission :", error);
        throw error;
    }
};
const getPermissionByName = async (name) => {
    try {
        const query = `SELECT * FROM permissions WHERE name = $1`;
        const params = [name];
        const result = await executeQuery(query, params);
        return result[0];
    } catch (error) {
        console.error("Error fetching permission :", error);
        throw error;
    }
}
const getPermissionsByRole = async (role_id) => {
    try {
        const query = `SELECT p.id, p.name, p.description
                       FROM permissions p
                                JOIN role_permissions rp ON p.id = rp.permission_id
                       WHERE rp.role_id = $1`;
        const params = [role_id];
        const result = await executeQuery(query, params);
        return result;
    } catch (error) {
        console.error("Error fetching permissions by role :", error);
        throw error;
    }
}
const updatePermission = async (id, name, description, updated_by) => {
    try {
        const checkPermissionQuery = `SELECT *
                                      FROM permissions
                                      WHERE id = $1`;
        const checkPermissionResult = await executeQuery(checkPermissionQuery, [id]);

        if (checkPermissionResult.length === 0) {
            return null;
        }
        const query = `UPDATE permissions
                       SET name        = $1,
                           description = $2
                       WHERE id = $3 RETURNING *`;
        const params = [name, description, id];
        const result = await executeQuery(query, params);
        const updatedPermission = result[0];

        await createLog('permission', updatedPermission.id, 'Permission updated', updated_by);
        return result[0];
    } catch (error) {
        console.error("Error updating permission :", error);
        throw error;
    }
    
};

const deletePermission = async (id) => {
  try {
    const checkPermissionQuery = `SELECT * FROM permissions WHERE id = $1`;
    const checkPermissionResult = await executeQuery(checkPermissionQuery, [
      id,
    ]);

    try {
        const checkPermissionQuery = `SELECT *
                                      FROM permissions
                                      WHERE id = $1`;
        const checkPermissionResult = await executeQuery(checkPermissionQuery, [id]);

        if (checkPermissionResult.length === 0) {
            return {status: 404, message: "Permission introuvable."};
        }

        const checkRoleQuery = `SELECT COUNT(*)
                                FROM role_permissions
                                WHERE permission_id = $1`;
        const checkRoleResult = await executeQuery(checkRoleQuery, [id]);

        if (parseInt(checkRoleResult[0].count, 10) > 0) {
            return {status: 400, message: "Impossible de supprimer la permission, des rôles y sont assignés."};
        }

        const query = `DELETE
                       FROM permissions
                       WHERE id = $1 RETURNING *`;
        const result = await executeQuery(query, [id]);

        return {status: 200, message: "Permission supprimé avec succès.", role: result[0]};
    } catch (error) {
        console.error("Error deleting permission :", error);
        throw error;
    }

    const checkRoleQuery = `SELECT COUNT(*) FROM role_permissions WHERE permission_id = $1`;
    const checkRoleResult = await executeQuery(checkRoleQuery, [id]);

    if (parseInt(checkRoleResult[0].count, 10) > 0) {
      return {
        status: 400,
        message:
          'Impossible de supprimer la permission, des rôles y sont assignés.',
      };
    }

    const query = `DELETE FROM permissions WHERE id = $1 RETURNING *`;
    const result = await executeQuery(query, [id]);

    return {
      status: 200,
      message: 'Permission supprimé avec succès.',
      role: result[0],
    };
  } catch (error) {
    console.error('Error deleting permission :', error);
    throw error;
  }
};

module.exports = {
  createPermission,
  getPermissions,
  getPermissionById,
  updatePermission,
  deletePermission,
  getPermissionByName,
  getPermissionsByRole
};
