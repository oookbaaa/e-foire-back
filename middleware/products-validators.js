function validateProduct(productData, variants) {
  // Validate product data
  if (!productData) {
    return 'Product data is required';
  }

  if (
    !productData.name ||
    typeof productData.name !== 'string' ||
    productData.name.trim().length === 0
  ) {
    return 'Product name is required';
  }

  if (!productData.category_id || isNaN(parseInt(productData.category_id))) {
    return 'Valid category ID is required';
  }

  // Validate variants
  if (!Array.isArray(variants) || variants.length === 0) {
    return 'At least one product variant is required';
  }

  for (const variant of variants) {
    if (
      !variant.price ||
      isNaN(parseFloat(variant.price)) ||
      parseFloat(variant.price) < 0
    ) {
      return 'Valid price is required for each variant';
    }

    if (typeof variant.stock !== 'number' || variant.stock < 0) {
      return 'Valid stock quantity is required for each variant';
    }

    if (
      !variant.sku ||
      typeof variant.sku !== 'string' ||
      variant.sku.trim().length === 0
    ) {
      return 'Valid SKU is required for each variant';
    }

    // Validate variant attributes if present
    if (variant.attributes) {
      if (!Array.isArray(variant.attributes)) {
        return 'Variant attributes must be an array';
      }

      for (const attr of variant.attributes) {
        if (
          (!attr.category_attribute_id ||
            isNaN(parseInt(attr.category_attribute_id))) &&
          (!attr.id || isNaN(parseInt(attr.id)))
        ) {
          return 'Valid category attribute ID is required for each variant attribute (either id or category_attribute_id)';
        }

        if (
          !attr.value ||
          typeof attr.value !== 'string' ||
          attr.value.trim().length === 0
        ) {
          return 'Valid value is required for each variant attribute';
        }
      }
    }
  }

  return null;
}

module.exports = {
  validateProduct,
};
