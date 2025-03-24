const { executeQuery } = require('../../config/database');

// Create a new delivery company
const createDeliveryCompany = async (companyData) => {
  const {
    name,
    email,
    contacts,
    phone,
    address,
    city,
    state,
    zip_code,
    country,
    status,
  } = companyData;

  const query = `
    INSERT INTO delivery_companies 
      (name, email, contacts, phone, address, city, state, zip_code, country, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *
  `;

  const params = [
    name,
    email,
    JSON.stringify(contacts || []),
    phone || null,
    address || null,
    city || null,
    state || null,
    zip_code || null,
    country || null,
    status || 'pending',
  ];

  try {
    const result = await executeQuery(query, params);
    return result[0];
  } catch (error) {
    console.error('Error creating delivery company:', error);
    throw error;
  }
};

// Get all delivery companies with optional filtering
const getAllDeliveryCompanies = async (filters = {}) => {
  let query = `SELECT * FROM delivery_companies`;
  const params = [];

  // Build WHERE clause based on filters
  const conditions = [];

  if (filters.status) {
    conditions.push(`status = $${params.length + 1}`);
    params.push(filters.status);
  }

  if (filters.name) {
    conditions.push(`name ILIKE $${params.length + 1}`);
    params.push(`%${filters.name}%`);
  }

  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }

  // Add ordering
  query += ` ORDER BY name ASC`;

  try {
    return await executeQuery(query, params);
  } catch (error) {
    console.error('Error getting delivery companies:', error);
    throw error;
  }
};

// Get a delivery company by ID
const getDeliveryCompanyById = async (id) => {
  const query = `SELECT * FROM delivery_companies WHERE id = $1`;
  const params = [id];

  try {
    const result = await executeQuery(query, params);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error getting delivery company by ID:', error);
    throw error;
  }
};

// Update a delivery company
const updateDeliveryCompany = async (id, updateData) => {
  // Get the current record first
  const currentCompany = await getDeliveryCompanyById(id);
  if (!currentCompany) {
    return null;
  }

  // Build the query dynamically based on provided fields
  const updateFields = [];
  const params = [];
  let paramCounter = 1;

  // Always update utime when updating records
  updateFields.push(`utime = CURRENT_TIMESTAMP`);

  Object.keys(updateData).forEach((key) => {
    if (key === 'contacts') {
      updateFields.push(`${key} = $${paramCounter}`);
      params.push(JSON.stringify(updateData[key]));
    } else if (updateData[key] !== undefined) {
      updateFields.push(`${key} = $${paramCounter}`);
      params.push(updateData[key]);
    }
    paramCounter++;
  });

  // If no fields to update other than utime, return the current company
  if (params.length === 0) {
    return currentCompany;
  }

  // Add the ID as the last parameter
  params.push(id);

  const query = `
    UPDATE delivery_companies 
    SET ${updateFields.join(', ')} 
    WHERE id = $${paramCounter}
    RETURNING *
  `;

  try {
    const result = await executeQuery(query, params);
    return result[0];
  } catch (error) {
    console.error('Error updating delivery company:', error);
    throw error;
  }
};

// Delete a delivery company
const deleteDeliveryCompany = async (id) => {
  const query = `DELETE FROM delivery_companies WHERE id = $1 RETURNING *`;
  const params = [id];

  try {
    const result = await executeQuery(query, params);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error deleting delivery company:', error);
    throw error;
  }
};

// Update delivery company status
const updateDeliveryCompanyStatus = async (id, status) => {
  const query = `
    UPDATE delivery_companies
    SET status = $1, utime = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING *
  `;
  const params = [status, id];

  try {
    const result = await executeQuery(query, params);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error updating delivery company status:', error);
    throw error;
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
