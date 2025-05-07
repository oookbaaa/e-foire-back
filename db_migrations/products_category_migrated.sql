-- Create product_categories table with hierarchical structure
CREATE TABLE product_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INT,
    level INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES product_categories(id) ON DELETE CASCADE
);

CREATE TABLE provider_product_categories (
    id SERIAL PRIMARY KEY,
    provider_id INT NOT NULL,
    category_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE,
    UNIQUE(provider_id, category_id)
);

CREATE TABLE category_attributes (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    reference VARCHAR(255),
    name VARCHAR(255),
    description TEXT,
    images JSON, --JOSN [{id, url, ordre}]
    provider_id INT NOT NULL,
    category_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE
);

CREATE TABLE product_variants (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL,
    price DECIMAL(10,2),
    stock INT,
    sku VARCHAR(100),
    images JSON,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE variant_attributes (
    id SERIAL PRIMARY KEY,
    variant_id INT NOT NULL,
    category_attribute_id INT NOT NULL,
    value VARCHAR(255),
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
    FOREIGN KEY (category_attribute_id) REFERENCES category_attributes(id) ON DELETE CASCADE
);

-- Index pour optimiser les performances
CREATE INDEX idx_variant_attr_value ON variant_attributes (value); --pour les recherches par valeur
CREATE INDEX idx_variant_attr_cat_attr ON variant_attributes (category_attribute_id); -- pour les jointures avec category_attributes
CREATE INDEX idx_variant_attr_composite ON variant_attributes (category_attribute_id, value); -- pour les recherches combinées par category_attribute_id et value
CREATE INDEX idx_product_category ON products (category_id); -- pour les jointures avec product_categories
CREATE INDEX idx_product_provider ON products (provider_id); -- pour les jointures avec providers
CREATE INDEX idx_product_variant_product ON product_variants (product_id); -- pour les jointures avec products
CREATE INDEX idx_category_attr_category ON category_attributes (category_id); -- pour les jointures avec product_categories
CREATE INDEX idx_provider_categories_provider ON provider_product_categories (provider_id); -- pour les jointures avec providers
CREATE INDEX idx_provider_categories_category ON provider_product_categories (category_id); -- pour les jointures avec product_categories