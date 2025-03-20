const { executeQuery } = require('../../config/database');

const createRole = async (name, description, permissions) => {
    try {
        const query = `INSERT INTO roles (name, description) VALUES ($1, $2) RETURNING *`;
        const params = [name, description];
        const result = await executeQuery(query, params);

        if (result.length > 0) {
            const roleId = result[0].id;
            await assignPermissionsToRole(roleId, permissions);
        }

        return result.length > 0 ? result[0] : null;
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
        return  await executeQuery(query);
    }catch (error){
        console.error("Error fetching roles : ", error);
        throw error;
    }
};
const getRoleById = async (id) => {
    try {
        const query = `
            SELECT r.id, r.name, json_agg(p.name) as permissions
            FROM roles r
                     LEFT JOIN role_permissions rp ON r.id = rp.role_id
                     LEFT JOIN permissions p ON rp.permission_id = p.id
            WHERE r.id = $1
            GROUP BY r.id
        `;

        const result = await executeQuery(query, [id]);

        if (result.length === 0) {
            return {message: `Role with ID ${id} not found` };
        }

        return result[0];
    } catch (error) {
        console.error("Error fetching role: ", error);
        throw error;
    }
};
const updateRole = async (id, name, description, permissions) => {
    try {
        const query = `
            UPDATE roles
            SET name = $1, description = $2
            WHERE id = $3
                RETURNING *
        `;
        const params = [name, description, id];
        const result = await executeQuery(query, params);

        if (result.length > 0) {
            await removePermissionsFromRole(id);
            await assignPermissionsToRole(id, permissions);
        }
        return result[0];
    } catch (error){
        console.error("Error updating role: ", error);
        throw error;
    }
};

const deleteRole = async (id) => {
    try {
        const checkUsersQuery = `SELECT COUNT(*) FROM user_roles WHERE role_id = $1`;
        const checkResult = await executeQuery(checkUsersQuery, [id]);

        if (checkResult[0].count > 0) {
            return {message : "Cannot delete role, users are assigned to this role."}
        }
        await removePermissionsFromRole(id);
        const query = `DELETE FROM roles WHERE id = $1 RETURNING *`;
        return executeQuery(query, [id]);
    } catch (e) {
        console.error("Error deleting role: ", e);
        throw e;
    }
};

const assignPermissionsToRole = async (roleId, permissions) => {
    try {
        for (const permissionId of permissions) {
            const query = `INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)`;
            await executeQuery(query, [roleId, permissionId]);
        }
    } catch (error){
        console.error("Cannot assign permissions to role ", error);
        throw error;
    }
};
const removePermissionsFromRole = async (roleId) => {
    try {
        const query = `DELETE FROM role_permissions WHERE role_id = $1`;
        await executeQuery(query, [roleId]);
    } catch (error){
        console.error("Cannot remove permissions from role ", error);
        throw error;
    }
};
module.exports = {
    createRole,
    getRoles,
    getRoleById,
    updateRole,
    deleteRole
};


