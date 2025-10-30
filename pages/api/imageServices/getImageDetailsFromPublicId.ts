import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const cloudinaryUploadImageDetails = async (publicId: any) => cloudinary.api
  .resource(publicId,
    { resource_type: 'image' })

export default cloudinaryUploadImageDetails