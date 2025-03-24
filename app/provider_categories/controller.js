const model = require('./model');

const createProviderCategory = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }
        const data = await model.createProviderCategory(name);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getProviderCategories = async (req, res) => {
    try {
        const data = await model.getProviderCategories();
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getProviderCategoryById = async (req, res) => {
    try {
        const data = await model.getProviderCategoryById(req.params.id);
        if (!data) {
            return res.status(404).json({ error: 'Provider category not found' });
        }
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const updateProviderCategory = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    try {
        const providerCategory = await model.getProviderCategoryById(id);
        if (!providerCategory) {
            return res.status(404).json({ error: 'Provider category not found' });
        }
        const data = await model.updateProviderCategory(req.params.id, name);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const deleteProviderCategory = async (req, res) => {
    try {
        const providerCategory = await model.getProviderCategoryById(req.params.id);
        if (!providerCategory) {
            return res.status(404).json({ error: 'Provider category not found' });
        }
        const data = await model.deleteProviderCategory(req.params.id);
        return res.status(200).json({message : 'Provider category deleted successfully'});
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createProviderCategory,
    getProviderCategories,
    getProviderCategoryById,
    updateProviderCategory,
    deleteProviderCategory
};