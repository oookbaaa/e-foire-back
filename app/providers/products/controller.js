const ProductModel = require('./model');
const { validateProduct } = require('../../../middleware/products-validators');
const fileUploadService = require('../../../files_management/fileUpload');
const db = require('../../../config/database');

class ProductController {
  // Helper method to handle direct file uploads without requiring an API call
  static getUploadUrl() {
    return '/api/file/upload/products';
  }

  static async getProviderProductCategories(req, res) {
    try {
      const providerId = req.user.providerId;
      const categories = await ProductModel.getProviderProductCategories(
        providerId
      );
      res.json(categories);
    } catch (error) {
      console.error('Error getting provider product categories:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getProductAttributesByCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const attributes = await ProductModel.getProductAttributesByCategory(
        categoryId
      );
      res.json(attributes);
    } catch (error) {
      console.error('Error getting product attributes:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async createProduct(req, res) {
    try {
      const providerId = req.user.providerId;
      console.log('Request body:', JSON.stringify(req.body, null, 2));
      console.log('Files:', req.files ? Object.keys(req.files) : 'No files');
      if (req.files && req.files.images) {
        console.log(
          'Image files found:',
          Array.isArray(req.files.images) ? req.files.images.length : 1
        );
      }

      // Parse the request body
      let productData;
      let variants;

      try {
        // Handle different ways the data might be submitted
        if (typeof req.body.productData === 'string') {
          productData = JSON.parse(req.body.productData);
        } else if (typeof req.body.productData === 'object') {
          productData = req.body.productData;
        } else if (req.body.productData) {
          productData = req.body.productData;
        } else {
          // If no specific productData, check if all fields are at the top level
          productData = {
            name: req.body.name,
            description: req.body.description,
            reference: req.body.reference,
            category_id: req.body.category_id || req.body.categoryId,
            images: req.body.productImages || [],
          };
        }

        if (typeof req.body.variants === 'string') {
          variants = JSON.parse(req.body.variants);
        } else if (Array.isArray(req.body.variants)) {
          variants = req.body.variants;
        } else if (req.body.variants) {
          variants = [req.body.variants];
        } else {
          // If no variants array, create one from the main data
          variants = [
            {
              price: req.body.price,
              stock: req.body.stock,
              sku: req.body.sku,
              images: req.body.images || [],
              attributes: req.body.attributes || [],
            },
          ];
        }

        // Ensure productData has all required fields
        if (!productData.name) productData.name = req.body.name;
        if (!productData.description)
          productData.description = req.body.description;
        if (!productData.reference) productData.reference = req.body.reference;
        if (!productData.category_id) {
          productData.category_id = req.body.category_id || req.body.categoryId;
        }

        // Ensure productData has an images array
        if (!productData.images) productData.images = [];

        console.log(
          'Parsed productData:',
          JSON.stringify(productData, null, 2)
        );
        console.log('Parsed variants:', JSON.stringify(variants, null, 2));
      } catch (e) {
        console.error('Error parsing data:', e);
        return res.status(400).json({ error: 'Invalid data format' });
      }

      // Validate the product data
      const validationError = validateProduct(productData, variants);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      // Add provider ID to product data
      const productDataWithProvider = {
        ...productData,
        provider_id: providerId,
      };

      // Get valid attributes for the selected category
      const validAttributes = await ProductModel.getValidCategoryAttributes(
        productData.category_id
      );
      console.log('Valid attributes for category:', validAttributes);

      // Check if all variant attributes are valid for the selected category
      if (variants && variants.length > 0) {
        for (const variant of variants) {
          if (variant.attributes && variant.attributes.length > 0) {
            for (const attr of variant.attributes) {
              const attributeId = attr.category_attribute_id || attr.id;
              if (attributeId) {
                const validAttr = validAttributes.find(
                  (va) => va.id === parseInt(attributeId)
                );
                if (!validAttr) {
                  // Display more user-friendly error message
                  return res.status(400).json({
                    error: `Attribute with ID ${attributeId} does not belong to the selected category. The attributes need to be valid for the chosen category.`,
                  });
                }
              }
            }
          }
        }
      }

      // Handle file uploads if any
      let uploadedImages = [];
      if (req.files && req.files.images) {
        // If only one file was uploaded, make it an array
        const imageFiles = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        console.log('Processing image files:', imageFiles.length);

        for (const imageFile of imageFiles) {
          console.log(
            'Processing file:',
            imageFile.name,
            'Size:',
            imageFile.size
          );

          // Create a modified request object with the current file
          const uploadReq = {
            files: {
              // The fileUpload utility expects a single file with any key name
              image: imageFile,
            },
          };

          try {
            const uploadResult = await fileUploadService.uploadFile(
              uploadReq,
              'products'
            );

            if (uploadResult.success) {
              console.log('Image uploaded successfully:', uploadResult.url);
              uploadedImages.push({
                id: Math.random().toString(36).substr(2, 9),
                url: uploadResult.url,
                ordre: 0,
              });
            } else {
              console.error('Image upload failed:', uploadResult.error);
            }
          } catch (error) {
            console.error('Error during file upload:', error);
          }
        }
      }

      // Check if we need to move images from variants to the product level
      // This is a common issue when frontend is sending all images at the variant level
      if (uploadedImages.length === 0 && variants && variants.length > 0) {
        // Check if the variants have images that should be at the product level
        for (const variant of variants) {
          if (variant.images && variant.images.length > 0) {
            // Move the first image from each variant to the product level if needed
            const variantImage = variant.images[0];
            if (variantImage && variantImage.url) {
              console.log(
                'Moving variant image to product level:',
                variantImage.url
              );
              uploadedImages.push({
                id: variantImage.id || Math.random().toString(36).substr(2, 9),
                url: variantImage.url,
                ordre: variantImage.ordre || 0,
              });
            }
          }
        }
      }

      console.log(
        'Creating product with data:',
        JSON.stringify(productDataWithProvider)
      );
      console.log('Variants:', JSON.stringify(variants));
      console.log('Uploaded images:', uploadedImages);

      const productId = await ProductModel.createProduct(
        productDataWithProvider,
        variants,
        uploadedImages
      );

      res.status(201).json({
        success: true,
        data: {
          id: productId,
          message: 'Product created successfully',
        },
      });
    } catch (error) {
      console.error('Error creating product:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }

  static async updateProduct(req, res) {
    try {
      const providerId = req.user.providerId;
      const { productId } = req.params;
      console.log('Request body:', req.body);
      console.log('Files:', req.files ? Object.keys(req.files) : 'No files');

      // Parse the request body
      let productData;
      let variants;

      try {
        // Handle different ways the data might be submitted
        if (typeof req.body.productData === 'string') {
          productData = JSON.parse(req.body.productData);
        } else if (typeof req.body.productData === 'object') {
          productData = req.body.productData;
        } else if (req.body.productData) {
          productData = req.body.productData;
        } else {
          // If no specific productData, check if all fields are at the top level
          productData = {
            name: req.body.name,
            description: req.body.description,
            reference: req.body.reference,
            category_id: req.body.category_id || req.body.categoryId,
            images: req.body.images || [],
          };
        }

        if (typeof req.body.variants === 'string') {
          variants = JSON.parse(req.body.variants);
        } else if (Array.isArray(req.body.variants)) {
          variants = req.body.variants;
        } else if (req.body.variants) {
          variants = [req.body.variants];
        } else {
          // If no variants array, create one from the main data
          variants = [
            {
              price: req.body.price,
              stock: req.body.stock,
              sku: req.body.sku,
              images: req.body.variantImages || [],
              attributes: req.body.attributes || [],
            },
          ];
        }

        // Make sure the images array is properly parsed if it's a string
        if (typeof productData.images === 'string') {
          try {
            productData.images = JSON.parse(productData.images);
          } catch (e) {
            console.error('Error parsing images string:', e);
            productData.images = [];
          }
        }

        // Ensure the images array is initialized
        if (!productData.images) {
          productData.images = [];
        }

        // Ensure each variant's images are properly initialized
        if (variants) {
          variants = variants.map((variant) => {
            // Make sure variant images array is properly parsed if it's a string
            if (typeof variant.images === 'string') {
              try {
                variant.images = JSON.parse(variant.images);
              } catch (e) {
                console.error('Error parsing variant images string:', e);
                variant.images = [];
              }
            }

            // Ensure the variant images array is initialized
            if (!variant.images) {
              variant.images = [];
            }

            return variant;
          });
        }

        console.log(
          'Parsed productData:',
          JSON.stringify(productData, null, 2)
        );
        console.log('Parsed variants:', JSON.stringify(variants, null, 2));
      } catch (parseError) {
        console.error('Error parsing product data:', parseError);
        return res.status(400).json({ error: 'Invalid product data format' });
      }

      // Check if required fields are present
      if (!productData.name || !productData.category_id) {
        return res.status(400).json({
          error: 'Missing required fields. Name and category are required.',
        });
      }

      // Ensure provider_id is set
      const productDataWithProvider = {
        ...productData,
        provider_id: providerId,
      };

      // Verify the product exists and belongs to this provider
      const checkQuery = `
              SELECT id FROM products WHERE id = $1 AND provider_id = $2
          `;
      const existingProduct = await db.executeQuery(checkQuery, [
        productId,
        providerId,
      ]);

      if (existingProduct.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Validate the product and variants
      const validationError = validateProduct(productData, variants);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      // Fetch valid attributes for the selected category
      const validAttributes = await ProductModel.getValidCategoryAttributes(
        productData.category_id
      );
      console.log('Valid attributes for category:', validAttributes);

      // Check if all variant attributes are valid for the selected category
      if (variants && variants.length > 0) {
        for (const variant of variants) {
          if (variant.attributes && variant.attributes.length > 0) {
            for (const attr of variant.attributes) {
              const attributeId = attr.category_attribute_id || attr.id;
              if (attributeId) {
                const validAttr = validAttributes.find(
                  (va) => va.id === parseInt(attributeId)
                );
                if (!validAttr) {
                  return res.status(400).json({
                    error: `Attribute with ID ${attributeId} does not belong to the selected category. The attributes need to be valid for the chosen category.`,
                  });
                }
              }
            }
          }
        }
      }

      // Process any newly uploaded images (if present)
      let uploadedImages = [];
      if (req.files && req.files.images) {
        // If only one file was uploaded, make it an array
        const imageFiles = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        console.log('Processing image files:', imageFiles.length);

        for (const imageFile of imageFiles) {
          console.log(
            'Processing file:',
            imageFile.name,
            'Size:',
            imageFile.size
          );

          // Create a modified request object with the current file
          const uploadReq = {
            files: {
              // The fileUpload utility expects a single file with any key name
              image: imageFile,
            },
          };

          try {
            const uploadResult = await fileUploadService.uploadFile(
              uploadReq,
              'products'
            );

            if (uploadResult.success) {
              console.log('Image uploaded successfully:', uploadResult.url);
              uploadedImages.push({
                id: Math.random().toString(36).substr(2, 9),
                url: uploadResult.url,
                ordre: 0,
              });
            } else {
              console.error('Image upload failed:', uploadResult.error);
            }
          } catch (error) {
            console.error('Error during file upload:', error);
          }
        }
      } else {
        // If there are no newly uploaded files, check if we already have images in the productData
        console.log(
          'No new images uploaded, using existing images:',
          Array.isArray(productData.images) ? productData.images.length : 0
        );

        // Add existing images from productData to our uploadedImages array
        if (productData.images && productData.images.length > 0) {
          uploadedImages = [...productData.images];
        }
      }

      // Check if we need to move images from variants to the product level
      // This is a common issue when frontend is sending all images at the variant level
      if (uploadedImages.length === 0 && variants && variants.length > 0) {
        // Check if the variants have images that should be at the product level
        for (const variant of variants) {
          if (variant.images && variant.images.length > 0) {
            // Move the first image from each variant to the product level if needed
            const variantImage = variant.images[0];
            if (variantImage && variantImage.url) {
              console.log(
                'Moving variant image to product level:',
                variantImage.url
              );
              uploadedImages.push({
                id: variantImage.id || Math.random().toString(36).substr(2, 9),
                url: variantImage.url,
                ordre: variantImage.ordre || 0,
              });
            }
          }
        }
      }

      console.log(
        'Updating product with data:',
        JSON.stringify(productDataWithProvider)
      );
      console.log('Variants:', JSON.stringify(variants));
      console.log('Uploaded images:', uploadedImages);

      const success = await ProductModel.updateProduct(
        productId,
        productDataWithProvider,
        variants,
        uploadedImages
      );

      if (!success) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
      });
    } catch (error) {
      console.error('Error updating product:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }

  static async deleteProduct(req, res) {
    try {
      const providerId = req.user.providerId;
      const { productId } = req.params;

      const success = await ProductModel.deleteProduct(productId, providerId);
      if (!success) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async filterProducts(req, res) {
    try {
      const providerId = req.user.providerId;
      const filters = {
        category_id: req.query.category_id,
        search: req.query.search,
        min_price: req.query.min_price,
        max_price: req.query.max_price,
      };

      const products = await ProductModel.filterProducts(providerId, filters);
      res.json({
        success: true,
        data: products,
      });
    } catch (error) {
      console.error('Error filtering products:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = ProductController;
