const db = require('../../../config/database');

class ProductModel {
  static async getProviderProductCategories(providerId) {
    const query = `
            SELECT pc.* 
            FROM product_categories pc
            INNER JOIN provider_product_categories ppc ON pc.id = ppc.category_id
            WHERE ppc.provider_id = $1
            ORDER BY pc.level, pc.name
        `;
    return await db.executeQuery(query, [providerId]);
  }

  static async getProductAttributesByCategory(categoryId) {
    const query = `
            SELECT * FROM category_attributes
            WHERE category_id = $1
            ORDER BY name
        `;
    return await db.executeQuery(query, [categoryId]);
  }

  static async createProduct(productData, variants, uploadedImagesParam = []) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Process uploaded images and ensure consistent format
      const uploadedImages = uploadedImagesParam.map((img) => ({
        ...img,
        // Ensure id is a string when storing in JSON
        id: img.id
          ? String(img.id)
          : Math.random().toString(36).substring(2, 9),
      }));

      // Combine uploaded images with any images in the productData
      const productImages = productData.images || [];
      const allProductImages = [...productImages, ...uploadedImages];

      // Check if the provider-category association already exists and add if it doesn't
      const providerCategoryQuery = `
                SELECT id FROM provider_product_categories 
                WHERE provider_id = $1 AND category_id = $2
            `;
      const providerCategoryResult = await client.query(providerCategoryQuery, [
        productData.provider_id,
        productData.category_id,
      ]);

      // If no existing association, create one
      if (providerCategoryResult.rows.length === 0) {
        const insertProviderCategoryQuery = `
                    INSERT INTO provider_product_categories (provider_id, category_id)
                    VALUES ($1, $2)
                `;
        await client.query(insertProviderCategoryQuery, [
          productData.provider_id,
          productData.category_id,
        ]);
      }

      // Insert product
      const productQuery = `
                INSERT INTO products (reference, name, description, images, provider_id, category_id)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id
            `;
      const productResult = await client.query(productQuery, [
        productData.reference,
        productData.name,
        productData.description,
        JSON.stringify(allProductImages),
        productData.provider_id,
        productData.category_id,
      ]);

      const productId = productResult.rows[0].id;

      // Verify all category attributes exist before inserting variants
      if (variants && variants.length > 0) {
        for (const variant of variants) {
          if (variant.attributes && variant.attributes.length > 0) {
            for (const attr of variant.attributes) {
              const attributeId = attr.category_attribute_id || attr.id;
              if (attributeId) {
                // Check if this category attribute exists
                const checkAttrQuery = `
                  SELECT id FROM category_attributes WHERE id = $1
                `;
                const attrResult = await client.query(checkAttrQuery, [
                  attributeId,
                ]);
                if (attrResult.rows.length === 0) {
                  throw new Error(
                    `Category attribute with ID ${attributeId} does not exist. Category might have changed.`
                  );
                }
              }
            }
          }
        }
      }

      // Insert variants
      for (const variant of variants) {
        // Ensure variant images are preserved
        const variantImages = variant.images || [];

        const variantQuery = `
                    INSERT INTO product_variants (product_id, price, stock, sku, images)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id
                `;
        const variantResult = await client.query(variantQuery, [
          productId,
          variant.price,
          variant.stock,
          variant.sku,
          JSON.stringify(variantImages),
        ]);

        const variantId = variantResult.rows[0].id;

        // Insert variant attributes
        if (variant.attributes && variant.attributes.length > 0) {
          const attrQuery = `
                        INSERT INTO variant_attributes (variant_id, category_attribute_id, value)
                        VALUES ($1, $2, $3)
                    `;
          for (const attr of variant.attributes) {
            try {
              // Use id as category_attribute_id if category_attribute_id is not provided
              const attributeId = attr.category_attribute_id || attr.id;
              if (!attributeId) {
                throw new Error(
                  'Either category_attribute_id or id must be provided for variant attributes'
                );
              }

              console.log(
                `Inserting variant attribute: variant_id=${variantId}, category_attribute_id=${attributeId}, value=${attr.value}`
              );
              await client.query(attrQuery, [
                variantId,
                attributeId,
                attr.value,
              ]);
            } catch (attrError) {
              console.error(
                `Error inserting attribute: ${JSON.stringify(attr)}`,
                attrError
              );
              throw new Error(
                `Failed to insert attribute: ${attributeId}, value: ${attr.value}. Error: ${attrError.message}`
              );
            }
          }
        }
      }

      await client.query('COMMIT');
      return productId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async updateProduct(
    productId,
    productData,
    variants,
    uploadedImages = []
  ) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Modify where it handles uploadedImages
      const allProductImages = Array.isArray(uploadedImages)
        ? uploadedImages.map((img) => ({
            ...img,
            // Ensure id is a string when storing in JSON
            id: img.id
              ? String(img.id)
              : Math.random().toString(36).substring(2, 9),
          }))
        : [];
      console.log(
        'Updating product with images:',
        JSON.stringify(allProductImages)
      );

      // Check if the provider-category association already exists and add if it doesn't
      const providerCategoryQuery = `
                SELECT id FROM provider_product_categories 
                WHERE provider_id = $1 AND category_id = $2
            `;
      const providerCategoryResult = await client.query(providerCategoryQuery, [
        productData.provider_id,
        productData.category_id,
      ]);

      // If no existing association, create one
      if (providerCategoryResult.rows.length === 0) {
        const insertProviderCategoryQuery = `
                    INSERT INTO provider_product_categories (provider_id, category_id)
                    VALUES ($1, $2)
                `;
        await client.query(insertProviderCategoryQuery, [
          productData.provider_id,
          productData.category_id,
        ]);
      }

      // Update product
      const productQuery = `
                UPDATE products 
                SET reference = $1, name = $2, description = $3, images = $4, category_id = $5, updated_at = CURRENT_TIMESTAMP
                WHERE id = $6 AND provider_id = $7
                RETURNING id
            `;
      const result = await client.query(productQuery, [
        productData.reference,
        productData.name,
        productData.description,
        JSON.stringify(allProductImages),
        productData.category_id,
        productId,
        productData.provider_id,
      ]);

      if (result.rows.length === 0) {
        throw new Error(
          `Product not found or you don't have permission to update it`
        );
      }

      // Delete existing variants and their attributes
      await client.query(
        'DELETE FROM variant_attributes WHERE variant_id IN (SELECT id FROM product_variants WHERE product_id = $1)',
        [productId]
      );
      await client.query('DELETE FROM product_variants WHERE product_id = $1', [
        productId,
      ]);

      // Verify all category attributes exist before inserting variants
      if (variants && variants.length > 0) {
        for (const variant of variants) {
          if (variant.attributes && variant.attributes.length > 0) {
            for (const attr of variant.attributes) {
              const attributeId = attr.category_attribute_id || attr.id;
              if (attributeId) {
                // Check if this category attribute exists
                const checkAttrQuery = `
                  SELECT id FROM category_attributes WHERE id = $1
                `;
                const attrResult = await client.query(checkAttrQuery, [
                  attributeId,
                ]);
                if (attrResult.rows.length === 0) {
                  throw new Error(
                    `Category attribute with ID ${attributeId} does not exist. Category might have changed.`
                  );
                }
              }
            }
          }
        }
      }

      // Insert new variants
      for (const variant of variants) {
        // Ensure variant images are preserved
        const variantImages = variant.images || [];

        const variantQuery = `
                    INSERT INTO product_variants (product_id, price, stock, sku, images)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id
                `;
        const variantResult = await client.query(variantQuery, [
          productId,
          variant.price,
          variant.stock,
          variant.sku,
          JSON.stringify(variantImages),
        ]);

        const variantId = variantResult.rows[0].id;

        // Insert variant attributes
        if (variant.attributes && variant.attributes.length > 0) {
          const attrQuery = `
                        INSERT INTO variant_attributes (variant_id, category_attribute_id, value)
                        VALUES ($1, $2, $3)
                    `;
          for (const attr of variant.attributes) {
            try {
              // Use id as category_attribute_id if category_attribute_id is not provided
              const attributeId = attr.category_attribute_id || attr.id;
              if (!attributeId) {
                throw new Error(
                  'Either category_attribute_id or id must be provided for variant attributes'
                );
              }

              console.log(
                `Inserting variant attribute: variant_id=${variantId}, category_attribute_id=${attributeId}, value=${attr.value}`
              );
              await client.query(attrQuery, [
                variantId,
                attributeId,
                attr.value,
              ]);
            } catch (attrError) {
              console.error(
                `Error inserting attribute: ${JSON.stringify(attr)}`,
                attrError
              );
              throw new Error(
                `Failed to insert attribute: ${attributeId}, value: ${attr.value}. Error: ${attrError.message}`
              );
            }
          }
        }
      }

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async deleteProduct(productId, providerId) {
    const query = `
            DELETE FROM products 
            WHERE id = $1 AND provider_id = $2
            RETURNING id
        `;
    const result = await db.executeQuery(query, [productId, providerId]);
    return result.length > 0;
  }

  static async filterProducts(providerId, filters = {}) {
    let query = `
            SELECT p.*, pc.name as category_name,
                   (SELECT json_agg(json_build_object(
                       'id', pv.id,
                       'price', pv.price,
                       'stock', pv.stock,
                       'sku', pv.sku,
                       'images', pv.images,
                       'attributes', (
                           SELECT json_agg(json_build_object(
                               'id', va.id,
                               'attribute_id', va.category_attribute_id,
                               'name', ca.name,
                               'value', va.value
                           ))
                           FROM variant_attributes va
                           JOIN category_attributes ca ON va.category_attribute_id = ca.id
                           WHERE va.variant_id = pv.id
                       )
                   ))
                   FROM product_variants pv
                   WHERE pv.product_id = p.id) as variants
            FROM products p
            JOIN product_categories pc ON p.category_id = pc.id
            WHERE p.provider_id = $1
        `;
    const queryParams = [providerId];
    let paramCount = 1;

    // Add filters
    if (filters.category_id) {
      paramCount++;
      query += ` AND p.category_id = $${paramCount}`;
      queryParams.push(filters.category_id);
    }

    if (filters.search) {
      paramCount++;
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      queryParams.push(`%${filters.search}%`);
    }

    if (filters.min_price) {
      paramCount++;
      query += ` AND EXISTS (
                SELECT 1 FROM product_variants pv 
                WHERE pv.product_id = p.id AND pv.price >= $${paramCount}
            )`;
      queryParams.push(filters.min_price);
    }

    if (filters.max_price) {
      paramCount++;
      query += ` AND EXISTS (
                SELECT 1 FROM product_variants pv 
                WHERE pv.product_id = p.id AND pv.price <= $${paramCount}
            )`;
      queryParams.push(filters.max_price);
    }

    // Add ordering
    query += ` ORDER BY p.created_at DESC`;

    return await db.executeQuery(query, queryParams);
  }

  static async getValidCategoryAttributes(categoryId) {
    const query = `
            SELECT id, name FROM category_attributes
            WHERE category_id = $1
        `;
    return await db.executeQuery(query, [categoryId]);
  }
}

module.exports = ProductModel;
