const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const uploadImage = async (file, folder = 'sneakers') => {
  return cloudinary.uploader.upload(file, {
    folder,
    resource_type: 'auto',
    transformation: [
      { quality: 'auto:best', fetch_format: 'auto' },
      { dpr: 'auto', responsive: true, width: 'auto', crop: 'scale' },
    ],
  });
};

const deleteImage = async (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};

module.exports = { cloudinary, uploadImage, deleteImage };
