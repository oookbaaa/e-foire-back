const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const fs = require('fs');
const path = require('path');

const setupSwagger = (app) => {
  // Helper function to safely load YAML docs
  const safeLoadYaml = (filePath) => {
    const fullPath = path.resolve(filePath);
    if (fs.existsSync(fullPath)) {
      return YAML.load(filePath);
    }
    console.warn(`Warning: Documentation file not found: ${filePath}`);
    return null;
  };

  // Helper function to setup docs route if YAML exists
  const setupDocsRoute = (route, filePath) => {
    const swaggerDoc = safeLoadYaml(filePath);
    if (swaggerDoc) {
      app.use(
        route,
        (req, res, next) => {
          req.swaggerDoc = swaggerDoc;
          next();
        },
        swaggerUi.serve,
        swaggerUi.setup()
      );
      console.log(`Swagger documentation available at: ${route}`);
    }
  };

  // Set up combined documentation
  const mainApiDocs = {
    openapi: '3.0.0',
    info: {
      title: 'E-Foire API Documentation',
      description: 'Complete API documentation for the E-Foire platform',
      version: '1.0.0',
    },
    servers: [
      {
        url: 'http://localhost:3015',
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Authentication', description: 'Authentication operations' },
      { name: 'Delivery Companies', description: 'Delivery company management' },
      { name: 'Providers', description: 'Provider management' },
      {
        name: 'Provider Categories',
        description: 'Provider category management',
      },
      { name: 'Users', description: 'User management' },
      { name: 'Roles', description: 'Role management' },
      { name: 'Permissions', description: 'Permission management' },
      { name: 'System History', description: 'System history operations' },
      { name: 'Common', description: 'Common operations' },
      { name: 'Products', description: 'Product operations' },
    ],
    paths: {},
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  };

  // Load and merge all available documentation
  const docPaths = [
    { path: './app/auth/docs.yaml', name: 'auth' },
    { path: './app/delivery_companies/docs.yaml', name: 'delivery_companies' },
    { path: './app/providers/docs.yaml', name: 'providers' },
    {
      path: './app/provider_categories/docs.yaml',
      name: 'provider_categories',
    },
    { path: './app/users/docs.yaml', name: 'users' },
    { path: './app/roles/docs.yaml', name: 'roles' },
    { path: './app/permissions/docs.yaml', name: 'permissions' },
    { path: './app/system-history/docs.yaml', name: 'system-history' },
    { path: './app/common/docs.yaml', name: 'common' },
    { path: './app/providers/products/docs.yaml', name: 'products' },
    
  ];

  docPaths.forEach(({ path: docPath, name }) => {
    const doc = safeLoadYaml(docPath);
    if (doc && doc.paths) {
      // Merge paths
      Object.keys(doc.paths).forEach((pathKey) => {
        // Add prefix to keep paths unique when they overlap
        const prefixedPathKey = pathKey.includes('/api/')
          ? pathKey
          : `/api/${name}${pathKey}`;
        mainApiDocs.paths[prefixedPathKey] = doc.paths[pathKey];
      });

      // Merge components/schemas if they exist
      if (doc.components && doc.components.schemas) {
        mainApiDocs.components.schemas = mainApiDocs.components.schemas || {};
        Object.keys(doc.components.schemas).forEach((schemaKey) => {
          // Add prefix to schemas to avoid collisions
          const prefixedSchemaKey = `${name}_${schemaKey}`;
          mainApiDocs.components.schemas[prefixedSchemaKey] =
            doc.components.schemas[schemaKey];

          // Update references in paths
          if (mainApiDocs.paths) {
            const pathsJson = JSON.stringify(mainApiDocs.paths);
            const updatedPathsJson = pathsJson.replace(
              new RegExp(
                `"\\$ref":\\s*"#/components/schemas/${schemaKey}"`,
                'g'
              ),
              `"$ref": "#/components/schemas/${prefixedSchemaKey}"`
            );
            mainApiDocs.paths = JSON.parse(updatedPathsJson);
          }
        });
      }
    }
  });

  // Set up main documentation route
  app.use(
    '/api-docs',
    (req, res, next) => {
      req.swaggerDoc = mainApiDocs;
      next();
    },
    swaggerUi.serve,
    swaggerUi.setup()
  );
  console.log('Combined API documentation available at: /api-docs');

  // Setup individual documentation routes

  setupDocsRoute('/docs/delivery_companies', './app/delivery_companies/docs.yaml');
  setupDocsRoute('/docs/auth', './app/auth/docs.yaml');
  setupDocsRoute(
    '/docs/delivery_companies',
    './app/delivery_companies/docs.yaml'
  );
  setupDocsRoute('/docs/providers', './app/providers/docs.yaml');
  setupDocsRoute(
    '/docs/provider_categories',
    './app/provider_categories/docs.yaml'
  );
  setupDocsRoute('/docs/roles', './app/roles/docs.yaml');
  setupDocsRoute('/docs/permissions', './app/permissions/docs.yaml');
  setupDocsRoute('/docs/users', './app/users/docs.yaml');
  setupDocsRoute('/docs/system-history', './app/system-history/docs.yaml');
  setupDocsRoute('/docs/common', './app/common/docs.yaml');
  setupDocsRoute('/docs/products', './app/providers/products/docs.yaml');
};

module.exports = { setupSwagger };
