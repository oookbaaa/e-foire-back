const model = require('./model');

const createProviderCategory = async (req, res) => {
    try {

        const {name} = req.body;
        if (!name) {
            return res.status(400).json({error: 'Name is required'});
        }

        const checkExists = await model.getProviderCategoryByName(name);
        if (checkExists) {
            return res.status(400).json({message: 'Catégorie fournisseurs déjà existante'});
        }
        const data = await model.createProviderCategory(name);

        res.status(201).json({message: "Provider Category created successfully", data: data});

    } catch (error) {
        return res.status(500).json({error: error.message});
    }
};

const getProviderCategories = async (req, res) => {
    try {
        const filters = {
            name: req.query.name,
        }
        const data = await model.getProviderCategories(filters);
        return res.status(200).json({
            count: data.length,
            data: data,
        });
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
};

const getProviderCategoryById = async (req, res) => {
    try {
        const data = await model.getProviderCategoryById(req.params.id);
        if (!data) {
            return res.status(404).json({error: 'Provider category not found'});
        }
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
};

const updateProviderCategory = async (req, res) => {
    const {id} = req.params;
    const {name} = req.body;
    try {
        const providerCategory = await model.getProviderCategoryById(id);
        if (!providerCategory) {
            return res.status(404).json({message: 'Provider category not found'});
        }
        const checkExists = await model.getProviderCategoryByName(name);
        if (checkExists && checkExists.id !== parseInt(id, 10)) {
            return res.status(400).json({message: 'Catégorie fournisseurs déjà existante'});
        }
        const data = await model.updateProviderCategory(req.params.id, name);
        res.status(201).json({
            message: "Provider Category updated successfully",
            data: data
        });

    } catch (error) {
        return res.status(500).json({error: error.message});
    }
};

const deleteProviderCategory = async (req, res) => {
    try {
        const result = await model.deleteProviderCategory(req.params.id);
        if (result.status === 404) {
            return res.status(404).json({message: result.message});
        }

        if (result.status === 400) {
            return res.status(400).json({message: result.message});
        }

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
};


module.exports = {
    createProviderCategory,
    getProviderCategories,
    getProviderCategoryById,
    updateProviderCategory,
    deleteProviderCategory
};