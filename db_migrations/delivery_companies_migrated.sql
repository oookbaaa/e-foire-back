CREATE TABLE delivery_companies (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        contacts JSONB NOT NULL DEFAULT '[]', -- Stores multiple contacts as JSON array
        phone VARCHAR(50),
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        zip_code VARCHAR(20),
        country VARCHAR(100),
        status TEXT CHECK (status IN ('active', 'inactive', 'pending')) DEFAULT 'pending',
        ctime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        utime TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
