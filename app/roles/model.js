const {executeQuery} = require('../../config/database');
const {createLog} = require("../system-history/model");

const createRole = async (name, description, permissions, created_by) => {
    try {
        const query = `INSERT INTO roles (name, description)
                       VALUES ($1, $2) RETURNING *`;
        const params = [name, description];
        const result = await executeQuery(query, params);

        if (result.length > 0) {
            const roleId = result[0].id;
            await assignPermissionsToRole(roleId, permissions);
        }
        const newRole = result[0];

        await createLog('role', newRole.id, 'Role created', created_by);

        return newRole;
    } catch (e) {
        console.error("Error creating role:", e);
        throw e;
    }
};

const getRoles = async () => {
    try {
        const query = `
            SELECT r.id, r.name, json_agg(p.name) as permissions
            FROM roles r
                     LEFT JOIN role_permissions rp ON r.id = rp.role_id
                     LEFT JOIN permissions p ON rp.permission_id = p.id
            GROUP BY r.id
        `;
        return await executeQuery(query);
    } catch (error) {
        console.error("Error fetching roles : ", error);
        throw error;
    }
};
const getRoleById = async (id) => {
    try {
        const query = `
            SELECT r.id,
                   r.name,
                   COALESCE(
                           JSON_AGG(
                                   JSON_BUILD_OBJECT(
                                           'id', p.id,
                                           'name', p.name,
                                           'description', p.description
                                   )
                           ) FILTER(WHERE p.id IS NOT NULL), '[]'
                   ) AS permissions
            FROM roles r
                     LEFT JOIN role_permissions rp ON r.id = rp.role_id
                     LEFT JOIN permissions p ON rp.permission_id = p.id
            WHERE r.id = $1
            GROUP BY r.id
        `;

        const result = await executeQuery(query, [id]);

        return result[0];
    } catch (error) {
        console.error("Error fetching role: ", error);
        throw error;
    }
};

const getRoleByName = async (name) => {
    try {
        const query = `SELECT * FROM roles WHERE name = $1`;
        const result = await executeQuery(query, [name]);
        return result[0];
    } catch (error) {
        console.error("Error fetching role: ", error);
        throw error;
    }
}
const updateRole = async (id, name, description, permissions, updated_by) => {
    try {
        const checkRoleQuery = `SELECT *
                                FROM roles
                                WHERE id = $1`;
        const checkRoleResult = await executeQuery(checkRoleQuery, [id]);

        if (checkRoleResult.length === 0) {
            return null;
        }

        const updateQuery = `
            UPDATE roles
            SET name        = $1,
                description = $2
            WHERE id = $3 RETURNING *
        `;
        const params = [name, description, id];
        const result = await executeQuery(updateQuery, params);

        if (result.length > 0) {
            await removePermissionsFromRole(id);
            await assignPermissionsToRole(id, permissions);
        }
        const updatedRole = result[0];

        await createLog('role', updatedRole.id, 'Role updated', updated_by);
        return updatedRole;
    } catch (error) {
        console.error("Error updating role: ", error);
        throw error;
    }
};

const deleteRole = async (id, res) => {
    try {
        const checkRoleQuery = `SELECT *
                                FROM roles
                                WHERE id = $1`;
        const checkRoleResult = await executeQuery(checkRoleQuery, [id]);

        if (checkRoleResult.length === 0) {
            return {status: 404, message: "Rôle introuvable."};
        }

        const checkUsersQuery = `SELECT COUNT(*)
                                 FROM user_roles
                                 WHERE role_id = $1`;
        const checkResult = await executeQuery(checkUsersQuery, [id]);

        if (parseInt(checkResult[0].count, 10) > 0) {
            return {status: 400, message: "Impossible de supprimer le rôle, des utilisateurs y sont assignés."};
        }

        await removePermissionsFromRole(id);

        const query = `DELETE
                       FROM roles
                       WHERE id = $1 RETURNING *`;
        const result = await executeQuery(query, [id]);

        return {status: 200, message: "Rôle supprimé avec succès.", role: result[0]};
    } catch (error) {
        console.error("Erreur lors de la suppression du rôle :", error);
        throw error;
    }
};

const assignPermissionsToRole = async (roleId, permissions) => {
    try {
        for (const permissionId of permissions) {
            const query = `INSERT INTO role_permissions (role_id, permission_id)
                           VALUES ($1, $2)`;
            await executeQuery(query, [roleId, permissionId]);
        }
    } catch (error) {
        console.error("Cannot assign permissions to role ", error);
        throw error;
    }
};
const removePermissionsFromRole = async (roleId) => {
    try {
        const query = `DELETE
                       FROM role_permissions
                       WHERE role_id = $1`;
        await executeQuery(query, [roleId]);
    } catch (error) {
        console.error("Cannot remove permissions from role ", error);
        throw error;
    }
};
module.exports = {
    createRole,
    getRoles,
    getRoleById,
    updateRole,
    deleteRole,
    getRoleByName
};


