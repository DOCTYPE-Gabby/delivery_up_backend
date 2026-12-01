import { v2 as cloudinary } from 'cloudinary';
import 'dotenv/config';
import { env } from 'process';

const cloudinaryConfig = cloudinary.config({
    cloud_name: env.CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET
    //secure: true
})