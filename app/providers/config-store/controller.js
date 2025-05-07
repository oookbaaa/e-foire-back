const model = require('./model');
const { generateVerificationCode, sendVerificationEmail } = require('../../../services/email-verification');
const providerModel = require('../../providers/model');
const fileUploadService = require('../../../files_management/fileUpload');
const path = require('path');
const fs = require('fs');
const { check } = require('express-validator');

// Step 1 : 
/// Get provider contacts
const getProviderContacts = async (req, res) => {
    try {
        const { providerId } = req.params;
        const contacts = await model.getProviderContacts(providerId);

        if (!contacts) {
            return res.status(404).json({
                message: 'Fournisseur non trouvés'
            });
        }

        res.json(contacts);
    } catch (error) {
        console.error('Error getting provider contacts:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des contacts du fournisseur',
            error: error.message
        });
    }
};

/// Update provider contacts
const updateProviderContacts = async (req, res) => {
    try {


        const { providerId } = req.params;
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
        } = req.body;

        let patente_url = null;

        // Handle patente file upload if exists
        if (req.files && req.files.patente) {
            const uploadResult = await fileUploadService.uploadFile(req, 'patentes');
            if (!uploadResult.success) {
                return res.status(400).json({
                    message: uploadResult.error || 'Erreur lors de l\'upload du fichier patente'
                });
            }
            patente_url = uploadResult.url;
        }

        // If providerId is undefined, create a new provider
        if (!providerId) {
            // Check if email already exists
            const existingProvider = await model.getProviderByEmail(email);
            if (existingProvider) {
                return res.status(400).json({
                    message: 'Cet email est déjà utilisé par un autre fournisseur'
                });
            }

            // Generate verification code
            const verificationCode = generateVerificationCode();
            console.log(verificationCode);

            const newProvider = await model.createProvider({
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
            });

            if (!newProvider) {
                return res.status(500).json({
                    message: 'Erreur lors de la création du fournisseur'
                });
            }

            // Store verification code and set is_shop_verified to false
            await model.storeVerificationCode(newProvider.id, verificationCode);
            await model.setShopVerificationStatus(newProvider.id, false);

            // Send verification email
            const emailSent = await sendVerificationEmail(email, verificationCode);
            if (!emailSent) {
                return res.status(500).json({
                    message: 'Erreur lors de l\'envoi du code de vérification'
                });
            }

            return res.status(201).json({
                message: 'Fournisseur créé avec succès. Un email de vérification a été envoyé.',
                data: newProvider
            });
        }

        // check if provider exists
        const provider = await providerModel.getProviderById(providerId);
        if (!provider) {
            return res.status(404).json({
                message: 'Fournisseur non trouvé'
            });
        }

        // If email is being changed
        if (email && email !== provider.email) {
            // Check if new email already exists
            const existingProvider = await model.getProviderByEmail(email);
            if (existingProvider) {
                return res.status(400).json({
                    message: 'Cet email est déjà utilisé par un autre fournisseur'
                });
            }

            const verificationCode = generateVerificationCode();
            console.log(verificationCode);

            // Store verification code and set is_shop_verified to false
            await model.storeVerificationCode(providerId, verificationCode);
            await model.setShopVerificationStatus(providerId, false);

            const emailSent = await sendVerificationEmail(email, verificationCode);

            if (!emailSent) {
                return res.status(500).json({
                    message: 'Erreur lors de l\'envoi du code de vérification'
                });
            }
        }

        // Update contacts
        const updateData = {
            name,
            email,
            phone,
            google_maps_url,
            company_name,
            matricule_fiscal,
            code_tva,
            adresse_facturation,
            patente_url
        };
        console.log("updateData", updateData);
        // Validate required fields
        if (!name) {
            return res.status(400).json({
                message: 'Le nom est obligatoire'
            });
        }

        if (!email) {
            return res.status(400).json({
                message: 'L\'email est obligatoire'
            });
        }

        // Only include password if it's being changed
        if (password) {
            updateData.password = password;
        }

        const updatedContacts = await model.updateProviderContacts(providerId, updateData);

        if (!updatedContacts) {
            return res.status(404).json({
                message: 'Erreur lors de la mise à jour des contacts'
            });
        }
        res.json({
            message: 'Contacts mis à jour avec succès',
            data: updatedContacts
        });
    } catch (error) {
        console.error('Error updating provider contacts:', error);
        res.status(500).json({
            message: 'Erreur lors de la mise à jour des contacts du fournisseur',
            error: error.message
        });
    }
};

// Step 2 : 
/// Update shop details
const updateShopDetails = async (req, res) => {
    console.log("******************REQUEST DETAILS******************");
    console.log("Headers:", req.headers);
    console.log("Content-Type:", req.headers['content-type']);
    console.log("Body:", req.body);
    console.log("Files:", req.files);
    console.log("Is fileUpload middleware available:", !!req.files);
    console.log("***********************************************");
    try {
        const { providerId } = req.params;
        const {
            phone_1,
            phone_2,
            slogan,
        } = req.body;
        let banner_image = null;
        let logo = null;

        // Handle banner_image file upload if exists
        if (req.files && req.files.banner_image) {
            const uploadResult = await fileUploadService.uploadFile(req, 'banner_images');
            if (!uploadResult.success) {
                return res.status(400).json({
                    message: uploadResult.error || 'Erreur lors de l\'upload du fichier banner_image'
                });
            }
            banner_image = uploadResult.url;
        }

        // Handle logo file upload if exists
        if (req.files && req.files.logo) {
            const uploadResult = await fileUploadService.uploadFile(req, 'logos');
            if (!uploadResult.success) {
                return res.status(400).json({
                    message: uploadResult.error || 'Erreur lors de l\'upload du fichier logo'
                });
            }
            logo = uploadResult.url;
        }

        // check if provider exists
        const provider = await providerModel.getProviderById(providerId);
        if (!provider) {
            return res.status(404).json({
                message: 'Fournisseur non trouvé'
            });
        }

        // check if shop is verified
        const isShopVerified = await model.isShopVerified(providerId);
        if (!isShopVerified) {
            return res.status(400).json({
                message: 'Le magasin n\'est pas vérifié'
            });
        }

        // Update shop details
        const updatedShopDetails = await model.updateShopDetails(providerId, {
            phone_1,
            phone_2,
            logo,
            banner_image,
            slogan,
        });

        if (!updatedShopDetails) {
            return res.status(404).json({
                message: 'Erreur lors de la mise à jour des détails du magasin'
            });
        }

        res.json({
            message: 'Détails du magasin mis à jour avec succès',
            data: updatedShopDetails
        });
    } catch (error) {
        console.error('Error updating shop details:', error);
        res.status(500).json({
            message: 'Erreur lors de la mise à jour des détails du magasin',
            error: error.message
        });
    }
};

/// Get shop details
const getShopDetails = async (req, res) => {
    try {
        const { providerId } = req.params;
        const shopDetails = await model.getShopDetails(providerId);

        if (!shopDetails) {
            return res.status(404).json({
                message: 'Détails du magasin non trouvés'
            });
        }

        res.json(shopDetails);
    } catch (error) {
        console.error('Error getting shop details:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des détails du magasin',
            error: error.message
        });
    }
};

/// Update theme selection
const updateThemeSelection = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { theme_id, primary_color, secondary_color, accent_color } = req.body;
        const checkProvider = await providerModel.getProviderById(providerId);
        if (!checkProvider) {
            return res.status(404).json({
                message: 'Fournisseur non trouvé'
            });
        }

        const updatedThemeSelection = await model.updateThemeSelection(providerId, {
            theme_id,
            primary_color,
            secondary_color,
            accent_color
        });

        if (!updatedThemeSelection) {
            return res.status(404).json({
                message: 'Erreur lors de la mise à jour de la sélection de thème'
            });
        }

        res.json({
            message: 'Thème mis à jour avec succès',
            data: updatedThemeSelection
        });
    } catch (error) {
        console.error('Error updating theme selection:', error);
        res.status(500).json({
            message: 'Erreur lors de la mise à jour de la sélection de thème',
            error: error.message
        });
    }
};

/// Get theme selection
const getThemeSelection = async (req, res) => {
    try {
        const { providerId } = req.params;
        const themeSelection = await model.getThemeSelection(providerId);
        if (!themeSelection) {
            return res.status(404).json({
                message: 'Fournisseur non trouvé'   
            });
        }
        res.json(themeSelection);
    } catch (error) {
        console.error('Error getting theme selection:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération de la sélection de thème',
            error: error.message
        });
    }
};



/// Verify email code
const verifyEmailCode = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { submittedCode } = req.body;

        // Verify code and update status
        const result = await model.verifyCodeAndUpdateStatus(providerId, submittedCode);

        if (!result) {
            return res.status(400).json({
                message: 'Code de vérification invalide ou expiré'
            });
        }

        res.json({
            message: 'Email vérifié avec succès',
            data: result
        });
    } catch (error) {
        console.error('Error verifying email:', error);
        res.status(500).json({
            message: 'Erreur lors de la vérification de l\'email',
            error: error.message
        });
    }
};

// Get product categories hierarchy
const getProductCategories = async (req, res) => {
    try {
        const categories = await model.getProductCategoriesLevelOne();
        res.json({
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error getting product categories:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des catégories de produits',
            error: error.message
        });
    }
};

// Store provider product categories
const storeProviderCategories = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { categoryIds } = req.body;

        if (!categoryIds || !Array.isArray(categoryIds)) {
            return res.status(400).json({
                message: 'Les IDs des catégories doivent être fournis sous forme de tableau'
            });
        }

        await model.storeProviderProductCategories(providerId, categoryIds);
        
        // Get the updated categories after storing
        const categories = await model.getProviderProductCategories(providerId);
        
        res.json({
            message: 'Catégories enregistrées avec succès',
            data: categories
        });
    } catch (error) {
        console.error('Error storing provider categories:', error);
        res.status(500).json({
            message: 'Erreur lors de la mise à jour des catégories du fournisseur',
            error: error.message
        });
    }
};

// Delete provider product category
const deleteProviderCategory = async (req, res) => {
    try {
        const { providerId, categoryId } = req.params;

        // First check if the category exists for this provider
        const exists = await model.checkProviderCategoryExists(providerId, categoryId);
        if (!exists) {
            return res.status(404).json({
                message: 'Catégorie non trouvée pour ce fournisseur'
            });
        }

        // If it exists, proceed with deletion
        await model.deleteProviderProductCategory(providerId, categoryId);
        
        res.json({
            message: 'Catégorie supprimée avec succès'
        });
    } catch (error) {
        console.error('Error deleting provider category:', error);
        res.status(500).json({
            message: 'Erreur lors de la suppression de la catégorie du fournisseur',
            error: error.message
        });
    }
};

// Get provider's product categories
const getProviderCategories = async (req, res) => {
    try {
        const { providerId } = req.params;
        
        const categories = await model.getProviderProductCategories(providerId);
        
        res.json({
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error getting provider categories:', error);
        res.status(500).json({
            message: 'Erreur lors de la récupération des catégories du fournisseur',
            error: error.message
        });
    }
};

module.exports = {
    getProviderContacts,
    updateProviderContacts,
    updateShopDetails,
    getShopDetails,
    verifyEmailCode,
    updateThemeSelection,
    getThemeSelection,
    getProductCategories,
    storeProviderCategories,
    deleteProviderCategory,
    getProviderCategories
};


