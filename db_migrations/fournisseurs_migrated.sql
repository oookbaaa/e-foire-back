-- CREATE TABLE provider_category (
--     id SERIAL PRIMARY KEY,
--     name VARCHAR(255) UNIQUE NOT NULL,
--     ctime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     utime TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TYPE provider_status AS ENUM ('active', 'inactive', 'pending');

-- CREATE TABLE providers (
--     id SERIAL PRIMARY KEY,
--     name VARCHAR(255) NOT NULL,
--     contacts JSONB NOT NULL DEFAULT '[]', -- Stores multiple contacts as JSON array
--     phone VARCHAR(50),
--     address TEXT,
--     city VARCHAR(100),
--     state VARCHAR(100),
--     zip_code VARCHAR(20),
--     country VARCHAR(100),
--     category_id INT REFERENCES provider_category(id) ON DELETE RESTRICT,
--     status provider_status DEFAULT 'pending',
--     ctime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
--     utime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
-- );
ALTER TABLE providers 
ADD COLUMN email VARCHAR(255),
ADD COLUMN phone_1 VARCHAR(255),
ADD COLUMN phone_2 VARCHAR(255),
ADD COLUMN logo VARCHAR(255),
ADD COLUMN banner_image VARCHAR(255),
ADD COLUMN slogan VARCHAR(255),
ADD COLUMN google_maps_url TEXT,
ADD COLUMN company_name VARCHAR(255),
ADD COLUMN patente_url VARCHAR(255),
ADD COLUMN matricule_fiscal VARCHAR(20),
ADD COLUMN code_tva VARCHAR(20),
ADD COLUMN theme_id VARCHAR(30),
ADD COLUMN adresse_facturation TEXT,
ADD COLUMN is_shop_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN verification_code VARCHAR(255),
ADD COLUMN verification_code_expires TIMESTAMPTZ,
ADD COLUMN password VARCHAR(255),
ADD COLUMN primary_color VARCHAR(255),
ADD COLUMN secondary_color VARCHAR(255),
ADD COLUMN accent_color VARCHAR(255);
