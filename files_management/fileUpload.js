// fileUpload.js
const express = require('express');
const fileUpload = require('express-fileupload');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const router = express.Router();

// Middleware setup for file upload
// No longer needed as we're using the global middleware
// router.use(fileUpload());

// Function to handle file upload
const uploadFile = async (req, directory) => {
  // Provide a default baseUrl if not set in environment
  const baseUrl = process.env.BASE_URL || 'http://localhost:3015';
  console.log('Starting file upload to directory:', directory);

  // Validate that req.files exists
  if (!req.files || Object.keys(req.files).length === 0) {
    console.error('No files were uploaded');
    return { success: false, error: 'No files were uploaded' };
  }

  try {
    // Get all files from the request
    const fileKeys = Object.keys(req.files);
    console.log('File keys in request:', fileKeys);

    // Array to store the results of all file uploads
    const uploadResults = [];

    // Ensure the upload directory exists
    const uploadPath = path.join(process.cwd(), 'uploads', directory);
    console.log('Upload path:', uploadPath);

    if (!fs.existsSync(uploadPath)) {
      console.log('Creating directory:', uploadPath);
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    // Process each file in the request
    for (const fileKey of fileKeys) {
      const file = req.files[fileKey];
      // Handle both single file and array of files under the same key
      const filesToProcess = Array.isArray(file) ? file : [file];

      for (const singleFile of filesToProcess) {
        console.log(
          'Processing file:',
          singleFile.name,
          'Size:',
          singleFile.size
        );

        const fileExt = path.extname(singleFile.name).toLowerCase();
        const isImage = ['.jpg', '.jpeg', '.png', '.gif'].includes(fileExt);
        const isVideo = ['.mp4', '.mov', '.avi'].includes(fileExt);
        const isDocument = ['.pdf'].includes(fileExt);

        if (!isImage && !isVideo && !isDocument) {
          console.error('Invalid file type:', fileExt);
          continue; // Skip this file but continue with others
        }

        // Adjust file size limits
        if (isImage && singleFile.size > 10 * 1024 * 1024) {
          // 10MB for images
          console.error('Image size exceeds limit:', singleFile.size);
          continue; // Skip this file but continue with others
        }
        if (isVideo && singleFile.size > 50 * 1024 * 1024) {
          // 50MB for videos
          console.error('Video size exceeds limit:', singleFile.size);
          continue; // Skip this file but continue with others
        }
        if (isDocument && singleFile.size > 10 * 1024 * 1024) {
          // 10MB for documents
          console.error('Document size exceeds limit:', singleFile.size);
          continue; // Skip this file but continue with others
        }

        const uniqueFilename = `${Date.now()}-${singleFile.name}`;
        const filePath = path.join(uploadPath, uniqueFilename);
        console.log('Saving file to:', filePath);

        try {
          // Move the file to the specified path
          await singleFile.mv(filePath);

          // Generate a URL that can be accessed from the browser
          const fileUrl = `/uploads/${directory}/${uniqueFilename}`;
          console.log('File uploaded successfully. URL:', fileUrl);

          uploadResults.push({
            url: fileUrl,
            type: isImage ? 'image' : isVideo ? 'video' : 'document',
          });
        } catch (err) {
          console.error('Error saving file:', err);
          // Continue with other files even if one fails
        }
      }
    }

    if (uploadResults.length === 0) {
      return { success: false, error: 'No files were successfully uploaded' };
    }

    return {
      success: true,
      uploadResults: uploadResults,
    };
  } catch (error) {
    console.error('File upload error:', error);
    return { success: false, error: `File upload failed: ${error.message}` };
  }
};

// Function to handle file upload from multer-style file object
const uploadFileMulter = async (file, directory, filename) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3015';

  // Create directory if it doesn't exist
  const uploadPath = path.join(process.cwd(), 'uploads', directory);

  try {
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    // We're receiving a file that's already been saved by multer
    // Just return the URL based on the filename
    const fileUrl = `/uploads/${directory}/${filename}`;

    console.log(`File upload successful: ${fileUrl}`);

    return fileUrl;
  } catch (error) {
    console.error('File upload error:', error);
    throw new Error(`File upload failed: ${error.message}`);
  }
};

// Route to handle single file upload
router.post('/upload/:directory', auth, async (req, res) => {
  const directory = req.params.directory;
  const result = await uploadFile(req, directory);

  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }

  // Return array of uploaded file URLs
  res.status(200).json({
    success: true,
    data: result.uploadResults.map((item) => ({
      url: item.url,
      type: item.type,
      id: Math.random().toString(36).substr(2, 9),
    })),
  });
});

router.delete('/mediaFile', auth, async (req, res) => {
  const { url, directory } = req.body;
  if (!url || !directory) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    // Extract file name from URL
    const fileName = path.basename(url);
    const filePath = path.join(__dirname, '../uploads', directory, fileName);

    // Check if the file exists and delete it
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    } else {
      console.warn(`File not found: ${filePath}`);
    }

    res.status(200).json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Test endpoint for file uploads (no authentication required for testing)
router.post('/test-upload/:directory', async (req, res) => {
  const directory = req.params.directory;
  console.log('Test upload endpoint called for directory:', directory);

  if (!req.files || Object.keys(req.files).length === 0) {
    console.log('No files in test upload request');
    return res.status(400).json({ error: 'No files were uploaded' });
  }

  try {
    const result = await uploadFile(req, directory);

    if (!result.success) {
      console.log('Test upload failed:', result.error);
      return res.status(400).json({ error: result.error });
    }

    console.log('Test upload successful:', result);
    res.status(200).json({
      message: 'File uploaded successfully',
      url: result.url,
      type: result.type,
    });
  } catch (error) {
    console.error('Error in test upload:', error);
    res.status(500).json({ error: 'Server error during test upload' });
  }
});

// Export the router and make uploadFile available on it
router.uploadFile = uploadFile;
router.uploadFileMulter = uploadFileMulter;

// Export the router
module.exports = router;
