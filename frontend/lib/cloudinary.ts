import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
export function cloudinaryReady() { return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET); }
export async function uploadImage(dataUrl: string) {
  if (!cloudinaryReady()) throw new Error('Cloudinary is not configured. Add credentials to the project root .env file.');
  const result = await cloudinary.uploader.upload(dataUrl, { folder: 'am-art-academia/artworks', resource_type: 'image' });
  return { url: result.secure_url, publicId: result.public_id };
}
