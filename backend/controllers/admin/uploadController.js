import multer from 'multer';
import cloudinary, { cloudinaryReady } from '../../config/cloudinary.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

export const receiveImage = (req, res, next) =>
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    return next(new ApiError(400, err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Upload failed. Please try again.'));
  });

// Checks the real file contents (not just the name) so only JPG, PNG and WebP get through.
const isAllowedImage = (b) =>
  (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
  (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') ||
  (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');

export const uploadImage = asyncHandler(async (req, res) => {
  if (!cloudinaryReady) {
    throw new ApiError(503, 'Image uploads are not set up yet. Add the CLOUDINARY_* values to backend/.env, or paste an image link instead.');
  }
  if (!req.file) throw new ApiError(400, 'Choose an image to upload.');
  if (!isAllowedImage(req.file.buffer)) throw new ApiError(400, 'Only JPG, PNG or WebP images are allowed.');

  const folder = ['products', 'categories'].includes(req.body.folder) ? req.body.folder : 'products';
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: `rbiq/${folder}`, resource_type: 'image' }, (err, r) => (err ? reject(err) : resolve(r)))
      .end(req.file.buffer);
  });

  res.status(201).json({ success: true, data: { url: result.secure_url, publicId: result.public_id } });
});