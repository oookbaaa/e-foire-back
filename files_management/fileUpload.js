// fileUpload.js
const express = require('express');
const fileUpload = require('express-fileupload');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const router = express.Router();

// Middleware setup for file upload
router.use(fileUpload());

// Function to handle file upload
const uploadFile = async (req, directory) => {
    const baseUrl = process.env.BASE_URL;
    
    if (!baseUrl) {
        return { success: false, error: 'BASE_URL not configured in environment' };
    }

    // Get the first file from req.files
    const fileFieldName = Object.keys(req.files)[0];
    if (!fileFieldName) {
        return { success: false, error: 'No file uploaded' };
    }

    const file = req.files[fileFieldName];
    const fileExt = path.extname(file.name).toLowerCase();
    const isImage = ['.jpg', '.jpeg', '.png'].includes(fileExt);
    const isVideo = ['.mp4', '.mov', '.avi'].includes(fileExt);
    const isDocument = ['.pdf'].includes(fileExt);

    if (!isImage && !isVideo && !isDocument) {
        return { success: false, error: 'Invalid file type' };
    }

    // Adjust file size limits
    if (isImage && file.size > 5 * 1024 * 1024) { // 5MB for images
        return { success: false, error: 'Image size exceeds 5MB limit' };
    }
    if (isVideo && file.size > 50 * 1024 * 1024) { // 50MB for videos
        return { success: false, error: 'Video size exceeds 50MB limit' };
    }
    if (isDocument && file.size > 10 * 1024 * 1024) { // 10MB for documents
        return { success: false, error: 'Document size exceeds 10MB limit' };
    }

    const uploadPath = path.join(__dirname, '../uploads', directory);

    try {
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        const uniqueFilename = `${Date.now()}-${file.name}`;
        const filePath = path.join(uploadPath, uniqueFilename);
        await file.mv(filePath);
        const fileUrl = `${directory}/${uniqueFilename}`;
        
        return { 
            success: true, 
            url: fileUrl,
            type: isImage ? "image" : (isVideo ? "video" : "document")
        };
    } catch (error) {
        console.error('File upload error:', error);
        return { success: false, error: 'File upload failed' };
    }
};

// Route to handle single file upload
router.post('/upload/:directory', auth, async (req, res) => {
    const directory = req.params.directory;
    const result = await uploadFile(req, directory);
    
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    res.status(200).json({ 
        url: result.url, 
        type: result.type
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

// Export the router and make uploadFile available on it
router.uploadFile = uploadFile;

// Export the router
module.exports = router;



