const { executeQuery } = require('../../../config/database');
const bcrypt = require('bcrypt');


// Step 1 : 
/// Update provider contacts
const updateProviderContacts = async (providerId, providerContactsData) => {
    const { 
        name,
        email,
        password,
        phone, 
        google_maps_url, 
        company_name, 
        matricule_fiscal, 
        code_tva, 
        adresse_facturation,
        patente_url
    } = providerContactsData;

    try {
        let query = `
            UPDATE providers
            SET name = $1,
                email = $2,
                phone = $3,
                google_maps_url = $4,
                company_name = $5,
                matricule_fiscal = $6,
                code_tva = $7,
                adresse_facturation = $8,
                patente_url = $9
        `;
        
        let values = [
            name,
            email,
            phone,
            google_maps_url,
            company_name,
            matricule_fiscal,
            code_tva,
            adresse_facturation,
            patente_url
        ];

        // If password is provided, include it in the update
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            query = query.replace('patente_url = $9', 'patente_url = $9, password = $10');
            values.push(hashedPassword);
        }

        // Add WHERE clause and RETURNING
        query += ` WHERE id = $${values.length + 1} RETURNING *`;
        values.push(providerId);

        const result = await executeQuery(query, values);
        return result[0] || null;
    } catch (error) {
        console.error('Error updating provider contacts:', error);
        throw error;
    }
};

/// Get provider contacts
const getProviderContacts = async (providerId) => {
    try {
        const query = `
            SELECT 
                id,
                name,
                email,
                phone,
                google_maps_url,
                company_name,
                matricule_fiscal,
                code_tva,
                adresse_facturation,
                patente_url,
                is_shop_verified
            FROM providers
            WHERE id = $1
        `;
        const result = await executeQuery(query, [providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error getting provider contacts:', error);
        throw error;
    }
};

/// Get provider by email
const getProviderByEmail = async (email) => {
    try {
        const query = `
            SELECT * FROM providers
            WHERE email = $1
        `;
        const result = await executeQuery(query, [email]);
        return result[0] || null;
    } catch (error) {
        console.error('Error getting provider by email:', error);
        throw error;
    }
};



// Step 2 : 
/// Update Shop Details
const updateShopDetails = async (providerId, shopDetailsData) => {
    const { 
        phone_1,
        phone_2,
        logo,
        banner_image,
        slogan,
    } = shopDetailsData;

    try {
        const query = `
            UPDATE providers    
            SET phone_1 = $1,
                phone_2 = $2,
                logo = $3,
                banner_image = $4,
                slogan = $5
            WHERE id = $6   
            RETURNING *
        `;
        const values = [
            phone_1,
            phone_2,
            logo,
            banner_image,
            slogan,
            providerId
        ];
        const result = await executeQuery(query, values);
        return result[0] || null;
    } catch (error) {
        console.error('Error updating shop details:', error);
        throw error;
    }
};

/// Get Shop Details
const getShopDetails = async (providerId) => {
    try {
        const query = `
            SELECT 
                phone_1,
                phone_2,
                logo,
                banner_image,
                slogan
            FROM providers
            WHERE id = $1
        `;
        const result = await executeQuery(query, [providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error getting shop details:', error);
        throw error;
    }
};

// Store verification code
const storeVerificationCode = async (providerId, code) => {
    try {
        const query = `
            UPDATE providers
            SET verification_code = $1,
                verification_code_expires = NOW() + INTERVAL '10 minutes'
            WHERE id = $2
            RETURNING *
        `;
        const result = await executeQuery(query, [code, providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error storing verification code:', error);
        throw error;
    }
};

// Verify code and update shop verification status
const verifyCodeAndUpdateStatus = async (providerId, submittedCode) => {
    try {
        const query = `
            UPDATE providers
            SET is_shop_verified = true,
                verification_code = NULL,
                verification_code_expires = NULL
            WHERE id = $1 
            AND verification_code = $2
            AND verification_code_expires > NOW()
            RETURNING *
        `;
        const result = await executeQuery(query, [providerId, submittedCode]);
        return result[0] || null;
    } catch (error) {
        console.error('Error verifying code:', error);
        throw error;
    }
};

const isShopVerified = async (providerId) => {
    try {
        const query = `
            SELECT is_shop_verified FROM providers WHERE id = $1
        `;
        const result = await executeQuery(query, [providerId]);
        return result[0]?.is_shop_verified || false;
    } catch (error) {
        console.error('Error checking shop verification status:', error);
        throw error;
    }
};

/// Create new provider
const createProvider = async (providerData) => {
    const { 
        name,
        email,
        password,
        phone, 
        google_maps_url, 
        company_name, 
        matricule_fiscal, 
        code_tva, 
        adresse_facturation,
        patente_url
    } = providerData;

    try {
        const query = `
            INSERT INTO providers (
                name,
                email,
                password,
                phone,
                google_maps_url,
                company_name,
                matricule_fiscal,
                code_tva,
                adresse_facturation,
                patente_url
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `;
        const hashedPassword = await bcrypt.hash(password, 10);

        const values = [
            name,
            email,
            hashedPassword,
            phone,
            google_maps_url,
            company_name,
            matricule_fiscal,
            code_tva,
            adresse_facturation,
            patente_url
        ];

        const result = await executeQuery(query, values);
        return result[0] || null;
    } catch (error) {
        console.error('Error creating provider:', error);
        throw error;
    }
};

/// Set shop verification status
const setShopVerificationStatus = async (providerId, status) => {
    try {
        const query = `
            UPDATE providers
            SET is_shop_verified = $1
            WHERE id = $2
            RETURNING *
        `;
        const result = await executeQuery(query, [status, providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error setting shop verification status:', error);
        throw error;
    }
};

// Theme Selection 
const updateThemeSelection = async (providerId, themeSelectionData) => {
    const {
        theme_id,
        primary_color,
        secondary_color,
        accent_color,
    } = themeSelectionData;

    try {
        const query = `
            UPDATE providers
            SET theme_id = $1,
                primary_color = $2,
                secondary_color = $3,
                accent_color = $4
            WHERE id = $5
            RETURNING *
        `;
        const result = await executeQuery(query, [theme_id, primary_color, secondary_color, accent_color, providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error updating theme selection:', error);
        throw error;
    }
};

/// Get theme selection
const getThemeSelection = async (providerId) => {
    try {
        const query = `
            SELECT id , theme_id, primary_color, secondary_color, accent_color FROM providers WHERE id = $1
        `;  
        const result = await executeQuery(query, [providerId]);
        return result[0] || null;
    } catch (error) {
        console.error('Error getting theme selection:', error);
        throw error;
    }
};  

// Get level one product categories with their complete hierarchy
const getProductCategoriesLevelOne = async () => {
    try {
        const query = `
            WITH RECURSIVE category_hierarchy AS (
                -- Base case: get all level 1 categories
                SELECT 
                    id,
                    name,
                    parent_id,
                    level,
                    ARRAY[id] as path,
                    ARRAY[name]::varchar[] as name_path
                FROM product_categories
                WHERE level = 1

                UNION ALL

                -- Recursive case: get all children
                SELECT 
                    c.id,
                    c.name,
                    c.parent_id,
                    c.level,
                    ch.path || c.id,
                    ch.name_path || c.name::varchar
                FROM product_categories c
                JOIN category_hierarchy ch ON c.parent_id = ch.id
            )
            SELECT 
                id,
                name,
                parent_id,
                level,
                path,
                name_path
            FROM category_hierarchy
            ORDER BY path;
        `;
        const result = await executeQuery(query);
        
        // Transform the result into a hierarchical structure
        const hierarchy = {};
        result.forEach(category => {
            if (category.level === 1) {
                hierarchy[category.id] = {
                    id: category.id,
                    name: category.name,
                    children: []
                };
            } else {
                // Find the parent in the hierarchy
                let current = hierarchy;
                for (let i = 0; i < category.path.length - 1; i++) {
                    const id = category.path[i];
                    if (i === 0) {
                        current = current[id];
                    } else {
                        current = current.children.find(c => c.id === id);
                    }
                }
                current.children.push({
                    id: category.id,
                    name: category.name,
                    children: []
                });
            }
        });

        return Object.values(hierarchy);
    } catch (error) {
        console.error('Error getting product categories hierarchy:', error);
        throw error;
    }
};

// Store provider product categories
const storeProviderProductCategories = async (providerId, categoryIds) => {
    try {
        // Get existing categories for this provider
        const existingCategoriesQuery = `
            SELECT category_id 
            FROM provider_product_categories 
            WHERE provider_id = $1
        `;
        const existingCategories = await executeQuery(existingCategoriesQuery, [providerId]);
        const existingCategoryIds = existingCategories.map(cat => cat.category_id);

        // Find only new categories to add (those that don't already exist)
        const categoriesToAdd = categoryIds.filter(id => !existingCategoryIds.includes(id));

        // Add only new categories
        if (categoriesToAdd.length > 0) {
            const values = categoriesToAdd.map((_, index) => `($1, $${index + 2})`).join(',');
            const addQuery = `
                INSERT INTO provider_product_categories (provider_id, category_id)
                VALUES ${values}
            `;
            const params = [providerId, ...categoriesToAdd];
            await executeQuery(addQuery, params);
        }

        return true;
    } catch (error) {
        console.error('Error storing provider product categories:', error);
        throw error;
    }
};

// Delete provider product category and its children
const deleteProviderProductCategory = async (providerId, categoryId) => {
    try {
        // First get all child categories
        const getChildrenQuery = `
            WITH RECURSIVE child_categories AS (
                -- Base case: get the category to delete
                SELECT id, parent_id
                FROM product_categories
                WHERE id = $1

                UNION ALL

                -- Recursive case: get all children
                SELECT pc.id, pc.parent_id
                FROM product_categories pc
                JOIN child_categories cc ON pc.parent_id = cc.id
            )
            SELECT id FROM child_categories;
        `;
        const childCategories = await executeQuery(getChildrenQuery, [categoryId]);
        const categoryIdsToDelete = childCategories.map(cat => cat.id);

        // Delete all categories (parent and children)
        const deleteQuery = `
            DELETE FROM provider_product_categories 
            WHERE provider_id = $1 AND category_id = ANY($2)
            RETURNING *
        `;
        const result = await executeQuery(deleteQuery, [providerId, categoryIdsToDelete]);
        return result.length > 0;
    } catch (error) {
        console.error('Error deleting provider product category:', error);
        throw error;
    }
};

// Check if provider category exists
const checkProviderCategoryExists = async (providerId, categoryId) => {
    try {
        const query = `
            SELECT id 
            FROM provider_product_categories 
            WHERE provider_id = $1 AND category_id = $2
        `;
        const result = await executeQuery(query, [providerId, categoryId]);
        return result.length > 0;
    } catch (error) {
        console.error('Error checking provider category:', error);
        throw error;
    }
};

// Get provider's product categories
const getProviderProductCategories = async (providerId) => {
    try {
        const query = `
            WITH RECURSIVE selected_categories AS (
                -- Get all categories selected by the provider
                SELECT DISTINCT
                    pc.id,
                    pc.name,
                    pc.parent_id,
                    pc.level
                FROM provider_product_categories ppc
                JOIN product_categories pc ON ppc.category_id = pc.id
                WHERE ppc.provider_id = $1
            ),
            category_hierarchy AS (
                -- Base case: get all selected categories and their parents
                SELECT DISTINCT
                    pc.id,
                    pc.name,
                    pc.parent_id,
                    pc.level,
                    ARRAY[pc.id] as path,
                    ARRAY[pc.name]::varchar[] as name_path
                FROM product_categories pc
                WHERE pc.id IN (
                    SELECT id FROM selected_categories
                    UNION
                    SELECT parent_id FROM selected_categories WHERE parent_id IS NOT NULL
                )

                UNION ALL

                -- Recursive case: get all children that are selected
                SELECT DISTINCT
                    c.id,
                    c.name,
                    c.parent_id,
                    c.level,
                    ch.path || c.id,
                    ch.name_path || c.name::varchar
                FROM product_categories c
                JOIN category_hierarchy ch ON c.parent_id = ch.id
                WHERE c.id IN (SELECT id FROM selected_categories)
            )
            SELECT DISTINCT ON (id)
                id,
                name,
                parent_id,
                level,
                path,
                name_path
            FROM category_hierarchy
            ORDER BY id, path;
        `;
        const result = await executeQuery(query, [providerId]);
        
        // Transform flat result into hierarchical structure
        const hierarchy = {};
        const categoryMap = {};

        // First pass: create all category objects
        result.forEach(category => {
            if (!categoryMap[category.id]) {
                categoryMap[category.id] = {
                    id: category.id,
                    name: category.name,
                    level: category.level,
                    children: []
                };
            }
        });

        // Second pass: build hierarchy
        result.forEach(category => {
            if (category.parent_id === null) {
                // Root category
                if (!hierarchy[category.id]) {
                    hierarchy[category.id] = categoryMap[category.id];
                }
            } else {
                // Find parent and add to its children if not already added
                const parent = categoryMap[category.parent_id];
                if (parent && !parent.children.some(child => child.id === category.id)) {
                    parent.children.push(categoryMap[category.id]);
                }
            }
        });

        return Object.values(hierarchy);
    } catch (error) {
        console.error('Error getting provider product categories:', error);
        throw error;
    }
};

module.exports = {
    updateProviderContacts,
    getProviderContacts,
    updateShopDetails,
    getShopDetails,
    storeVerificationCode,
    verifyCodeAndUpdateStatus,
    isShopVerified,
    createProvider,
    getProviderByEmail,
    setShopVerificationStatus,
    updateThemeSelection,
    getThemeSelection,
    getProductCategoriesLevelOne,
    storeProviderProductCategories,
    deleteProviderProductCategory,
    checkProviderCategoryExists,
    getProviderProductCategories,
};

