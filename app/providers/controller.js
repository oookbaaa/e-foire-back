const model = require('./model');
const providerCategoryModel = require('../provider_categories/model');
const { v4: uuidv4 } = require('uuid');

const createProvider = async (req, res) => {
    const {id} = req.params;
    console.log(req.params)
    console.log(id)

    try {
        if (!id) {
            console.log(!id)
            return res.status(400).json({error: "Category ID is required"});
        }

        const provider_category = await providerCategoryModel.getProviderCategoryById(id);
        console.log("providers_category", provider_category)
        if (!provider_category) {
            return res.status(404).json({error: "Category not found"});
        }
        const providerData = req.body;
        if(providerData.contacts && Array.isArray(providerData.contacts)) {
            providerData.contacts = providerData.contacts.map((contact) => {
                if (!contact.id) {
                    return {...contact, id: uuidv4()};
                }
                return contact;
            });
        }
        const newProvider = await model.createProvider(id, req.body);
        res.status(201).json({message: "Provider created successfully", provider: newProvider});

    } catch (error) {
        console.log(error)
        res.status(500).json({error: error.message || "Server Error"});
    }
};

const getProviders = async (req, res) => {
    try {
        const filters = {
            status: req.query.status,
            name: req.query.name,
            city: req.query.city
        }

        const providers = await model.getAllProviders(filters);
        return res.status(200).json({
            count: providers.length,
            data: providers,
        });
    } catch (error) {
        res.status(500).json({error: error.message || "Server Error"});
    }
};

const getProviderById = async (req, res) => {
    try {
        const provider = await model.getProviderById(req.params.id);
        if (!provider) {
            return res.status(404).json({error: "Provider not found"});
        }
        res.status(200).json(provider);
    } catch (error) {
        res.status(500).json({error: error.message || "Server Error"});
    }
};

const updateProvider = async (req, res) => {
    try {
        const provider = await model.getProviderById(req.params.id);
        if (!provider) {
            return res.status(404).json({error: "Provider not found"});
        }
        const data = await model.updateProvider(req.params.id, req.body);
        return res.status(200).json({
            message: 'Provider updated successfully',
            data: data,
        });
    } catch (error) {
        res.status(500).json({error: error.message || "Server Error"});
    }
};

const deleteProvider = async (req, res) => {
    try {
        const provider = await model.getProviderById(req.params.id);
        if (!provider) {
            return res.status(404).json({message: "Provider not found"});
        }
        const data = await model.deleteProvider(req.params.id);
        res.status(200).json({message: "Provider deleted successfully"});
    } catch (error) {
        res.status(500).json({error: error.message || "Server Error"});
    }
};

const updateProviderStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const {status} = req.body;

        if (!status || !['active', 'inactive', 'pending'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid status. Must be active, inactive, or pending',
            });
        }

        const provider = await model.getProviderById(id);

        if (!provider) {
            return res.status(404).json({message: 'Provider not found'});
        }

        // Update the provider status
        const updatedCompany = await model.updateProviderStatus(id, status);

        return res.status(200).json({
            message: `Provider status updated to ${status} successfully`,
            data: updatedCompany,
        });
    } catch (error) {
        console.error('Error updating  provider status:', error);
        return res
            .status(500)
            .json({message: 'Server error', error: error.message});
    }
};

module.exports = {
    createProvider,
    getProviders,
    getProviderById,
    updateProvider,
    deleteProvider,
    updateProviderStatus
};

