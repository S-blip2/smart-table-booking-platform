const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// Ensure uploads folder exists for local fallback
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Memory storage is ideal for piping to Cloudinary or disk
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter
});

/**
 * Helper to upload image buffer to Cloudinary or fallback to local disk.
 * Returns { imageUrl, imagePublicId }
 */
async function processImageUpload(file) {
  if (!file) {
    return {
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      imagePublicId: ''
    };
  }

  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'restaurant_booking', resource_type: 'image' },
        (error, result) => {
          if (error) {
            console.error('[Cloudinary Upload Error]', error);
            return reject(error);
          }
          resolve({
            imageUrl: result.secure_url,
            imagePublicId: result.public_id
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  } else {
    // Local disk fallback
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `restaurant_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = path.join(uploadDir, filename);

    fs.writeFileSync(filePath, file.buffer);

    return {
      imageUrl: `/uploads/${filename}`,
      imagePublicId: filename
    };
  }
}

module.exports = {
  upload,
  processImageUpload
};
