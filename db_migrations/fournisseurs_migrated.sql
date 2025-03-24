CREATE TABLE provider_category (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    ctime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    utime TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE provider_status AS ENUM ('active', 'inactive', 'pending');

CREATE TABLE providers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contacts JSONB NOT NULL DEFAULT '[]', -- Stores multiple contacts as JSON array
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100),
    category_id INT REFERENCES provider_category(id) ON DELETE RESTRICT,
    status provider_status DEFAULT 'pending',
    ctime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    utime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);




