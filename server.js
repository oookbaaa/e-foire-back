const express = require('express');
const dotenv = require('dotenv');
const cors = require('./config/cors');
// const cors = require('cors');
const { setupSwagger } = require('./config/documentation');
const routes = require('./config/routes');
const path = require('path');
const { runMigrations } = require('./config/database');
const fileUpload = require('express-fileupload');

dotenv.config();
const app = express();
app.use(express.json({ limit: '10mb' }));

// CORS Configuration
app.use(cors);

// Configure file upload middleware BEFORE other middleware
app.use(
  fileUpload({
    createParentPath: true,
    limits: {
      fileSize: 25 * 1024 * 1024, // Increased to 25MB max file size per file
    },
    debug: true, // Enable debug mode to log file upload issues
    useTempFiles: true, // Use temp files to handle large uploads
    tempFileDir: path.join(process.cwd(), 'tmp'), // Set temp directory
    abortOnLimit: false, // Don't abort on limit, let the app handle it gracefully
  })
);

// Swagger Documentation Setup
setupSwagger(app);

// Serve static files from /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', routes);

// Start the server
const PORT = process.env.PORT || 3015;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  runMigrations();
});
