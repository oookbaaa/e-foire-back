const model = require('./model');
const { validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

// Create a new delivery company
const createDeliveryCompany = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const companyData = req.body;

    // Ensure contacts have UUIDs
    if (companyData.contacts && Array.isArray(companyData.contacts)) {
      companyData.contacts = companyData.contacts.map((contact) => {
        if (!contact.id) {
          return { ...contact, id: uuidv4() };
        }
        return contact;
      });
    }

    // Create the delivery company
    const company = await model.createDeliveryCompany(companyData);

    return res.status(201).json({
      message: 'Delivery company created successfully',
      data: company,
    });
  } catch (error) {
    console.error('Error creating delivery company:', error);
    if (error.code === '23505') {
      // Unique constraint violation
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

// Get all delivery companies with optional filtering
const getAllDeliveryCompanies = async (req, res) => {
  try {
    // Extract filters from query parameters
    const filters = {
      status: req.query.status,
      name: req.query.name,
    };

    const companies = await model.getAllDeliveryCompanies(filters);

    return res.status(200).json({
      count: companies.length,
      data: companies,
    });
  } catch (error) {
    console.error('Error getting delivery companies:', error);
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

// Get a delivery company by ID
const getDeliveryCompanyById = async (req, res) => {
  try {
    const id = req.params.id;
    const company = await model.getDeliveryCompanyById(id);

    if (!company) {
      return res.status(404).json({ message: 'Delivery company not found' });
    }

    return res.status(200).json(company);
  } catch (error) {
    console.error('Error getting delivery company:', error);
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

// Update a delivery company
const updateDeliveryCompany = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const id = req.params.id;
    const updateData = req.body;

    // Ensure any new contacts have UUIDs
    if (updateData.contacts && Array.isArray(updateData.contacts)) {
      updateData.contacts = updateData.contacts.map((contact) => {
        if (!contact.id) {
          return { ...contact, id: uuidv4() };
        }
        return contact;
      });
    }

    // Check if delivery company exists
    const existingCompany = await model.getDeliveryCompanyById(id);

    if (!existingCompany) {
      return res.status(404).json({ message: 'Delivery company not found' });
    }

    // If user is not admin, check if they are the company owner
    if (!req.user.isSuperAdmin && !req.user.roles.includes('admin')) {
      // Logic to check if user is associated with the company
      // This depends on how you're tracking company ownership/association
      // For now, we'll just proceed - you should add proper check here
    }

    // Update the delivery company
    const updatedCompany = await model.updateDeliveryCompany(id, updateData);

    return res.status(200).json({
      message: 'Delivery company updated successfully',
      data: updatedCompany,
    });
  } catch (error) {
    console.error('Error updating delivery company:', error);
    if (error.code === '23505') {
      // Unique constraint violation
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

// Delete a delivery company
const deleteDeliveryCompany = async (req, res) => {
  try {
    const id = req.params.id;

    // Check if delivery company exists
    const existingCompany = await model.getDeliveryCompanyById(id);

    if (!existingCompany) {
      return res.status(404).json({ message: 'Delivery company not found' });
    }

    // Delete the delivery company
    await model.deleteDeliveryCompany(id);

    return res.status(204).send();
  } catch (error) {
    console.error('Error deleting delivery company:', error);
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

// Update delivery company status (approve/reject)
const updateDeliveryCompanyStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (!status || !['active', 'inactive', 'pending'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid status. Must be active, inactive, or pending',
      });
    }

    // Check if delivery company exists
    const existingCompany = await model.getDeliveryCompanyById(id);

    if (!existingCompany) {
      return res.status(404).json({ message: 'Delivery company not found' });
    }

    // Update the delivery company status
    const updatedCompany = await model.updateDeliveryCompanyStatus(id, status);

    return res.status(200).json({
      message: `Delivery company status updated to ${status} successfully`,
      data: updatedCompany,
    });
  } catch (error) {
    console.error('Error updating delivery company status:', error);
    return res
      .status(500)
      .json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createDeliveryCompany,
  getAllDeliveryCompanies,
  getDeliveryCompanyById,
  updateDeliveryCompany,
  deleteDeliveryCompany,
  updateDeliveryCompanyStatus,
};
