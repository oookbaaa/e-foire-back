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
    getThemeSelection
};

