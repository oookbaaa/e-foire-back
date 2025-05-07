-- Root categories (level 1)
INSERT INTO product_categories (name, level) VALUES
('Electronics', 1),
('Fashion', 1),
('Home & Kitchen', 1);

-- Subcategories for Electronics (level 2)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Phones', 1, 2),
('Computers', 1, 2),
('TV & Video', 1, 2);

-- Subcategories for Fashion (level 2)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Men', 2, 2),
('Women', 2, 2);

-- Sub-subcategories for Phones (level 3)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Smartphones', 4, 3),
('Feature Phones', 4, 3);

-- Sub-subcategories for Computers (level 3)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Laptops', 5, 3),
('Desktops', 5, 3),
('Tablets', 5, 3);

-- Sub-subcategories for Women (level 3)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Dresses', 7, 3),
('Shoes', 7, 3);

-- Subcategories for Home & Kitchen (level 2)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Furniture', 3, 2),
('Kitchen Appliances', 3, 2);

-- Sub-subcategories for Furniture (level 3)
INSERT INTO product_categories (name, parent_id, level)
VALUES
('Sofas', 13, 3),
('Beds', 13, 3);
