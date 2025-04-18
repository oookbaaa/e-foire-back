const { executeQuery } = require('../../config/database');
const bcrypt = require('bcrypt');

const createProvider = async (category_id, providerData) => {
  const {
    name,
    contacts,
    phone,
    email,
    company_name,
    address,
    city,
    state,
    zip_code,
    country,
    status,
  } = providerData;

  const values = [
    name,
    JSON.stringify(contacts), // Convert contacts list to JSON string
    phone,
    email,
    company_name,
    address,
    city,
    state,
    zip_code,
    country,
    category_id,
    status || 'pending', // Default status
  ];
  const query = `
        INSERT INTO providers (name, contacts, phone, email, company_name, address, city, state, zip_code, country, category_id, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *
`;

  try {
    const result = await executeQuery(query, values);
    return result[0];
  } catch (error) {
    console.error('Error creating provider:', error);
    throw new Error('Database Error: Unable to create provider category');
  }
};

const getAllProviders = async (filters = {}) => {
  try {
    let query = `
            SELECT 
                p.*, 
                json_build_object(
                    'id', c.id,
                    'name', c.name,
                    'ctime', c.ctime,
                    'utime', c.utime
                ) AS category
            FROM providers p
            LEFT JOIN provider_category c ON p.category_id = c.id
        `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      params.push(filters.status);
      conditions.push(`status = $${params.length}`);
    }
    if (filters.name) {
      params.push(`${filters.name}%`);
      conditions.push(`p.name ILIKE $${params.length}`);
    }
    if (filters.city) {
      params.push(filters.city);
      conditions.push(`p.city ILIKE $${params.length}`);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY name ASC';
    return await executeQuery(query, params);
  } catch (error) {
    console.error('Error fetching providers:', error);
    throw new Error('Database Error: Unable to fetch providers');
  }
};

const getProviderById = async (id) => {
  try {
    const query = `
            SELECT 
                p.*, 
                json_build_object(
                    'id', c.id,
                    'name', c.name,
                    'ctime', c.ctime,
                    'utime', c.utime
                ) AS category
            FROM providers p
            LEFT JOIN provider_category c ON p.category_id = c.id
            WHERE p.id = $1
        `;
    const result = await executeQuery(query, [id]);
    return result[0];
  } catch (error) {
    console.error('Error fetching provider by ID:', error);
    throw new Error('Database Error: Unable to fetch provider by ID');
  }
};

const updateProvider = async (id, providerData) => {
  const {
    name,
    contacts,
    phone,
    address,
    city,
    state,
    zip_code,
    country,
    category_id,
    status,
  } = providerData;

  const values = [
    name,
    JSON.stringify(contacts), // Convert contacts list to JSON string
    phone,
    address,
    city,
    state,
    zip_code,
    country,
    category_id,
    status,
    id,
  ];
  const query = `
        UPDATE providers
        SET name        = $1,
            contacts    = $2,
            phone       = $3,
            address     = $4,
            city        = $5,
            state       = $6,
            zip_code    = $7,
            country     = $8,
            category_id = $9,
            status      = $10
        WHERE id = $11 RETURNING *
    `;

  try {
    const result = await executeQuery(query, values);
    return result[0];
  } catch (error) {
    console.error('Error updating provider:', error);
    throw new Error('Database Error: Unable to update provider');
  }
};

const deleteProvider = async (id) => {
  try {
    const query = 'DELETE FROM providers WHERE id = $1 RETURNING *';
    const result = await executeQuery(query, [id]);
    return result[0];
  } catch (error) {
    console.error('Error deleting provider:', error);
    throw new Error('Database Error: Unable to delete provider');
  }
};

const updateProviderStatus = async (id, status) => {
  const query = `
        UPDATE providers
        SET status = $1,
        utime  = CURRENT_TIMESTAMP
        WHERE id = $2 RETURNING *
    `;
  const params = [status, id];

  try {
    const result = await executeQuery(query, params);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error updating provider status:', error);
    throw error;
  }
};

// Find provider by email (for authentication)
const findProviderByEmail = async (email) => {
  try {
    const query = `SELECT * FROM providers WHERE email = $1`;
    const result = await executeQuery(query, [email]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error finding provider by email:', error);
    throw new Error('Database Error: Unable to find provider by email');
  }
};

// Find provider by phone number (for authentication)
const findProviderByPhone = async (phone) => {
  try {
    const query = `SELECT * FROM providers WHERE phone = $1`;
    const result = await executeQuery(query, [phone]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error finding provider by phone:', error);
    throw new Error('Database Error: Unable to find provider by phone');
  }
};

// Find provider by Company name (for authentication)
const findProviderByCompanyName = async (company_name) => {
  try {
    const query = `SELECT * FROM providers WHERE company_name = $1`;
    const result = await executeQuery(query, [company_name]);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Error finding provider by name:', error);
    throw new Error('Database Error: Unable to find provider by name');
  }
};

// Check if provider is active
const isProviderActive = async (id) => {
  try {
    const query = `SELECT status FROM providers WHERE id = $1`;
    const result = await executeQuery(query, [id]);
    return result.length > 0 ? result[0].status === 'active' : false;
  } catch (error) {
    console.error('Error checking provider status:', error);
    throw new Error('Database Error: Unable to check provider status');
  }
};

// Get provider password by ID
const getProviderPassword = async (id) => {
  try {
    const query = `SELECT password FROM providers WHERE id = $1`;
    const result = await executeQuery(query, [id]);
    return result.length > 0 ? result[0].password_hash : null;
  } catch (error) {
    console.error('Error getting provider password:', error);
    throw new Error('Database Error: Unable to get provider password');
  }
};

// Compare provider password
const compareProviderPassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  createProvider,
  getAllProviders,
  getProviderById,
  updateProvider,
  deleteProvider,
  updateProviderStatus,
  findProviderByEmail,
  findProviderByPhone,
  findProviderByCompanyName,
  isProviderActive,
  getProviderPassword,
  compareProviderPassword,
};
