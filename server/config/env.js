import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

export const SERVER_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT_DIR = path.join(SERVER_DIR, '..');
dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

const prod = process.env.NODE_ENV === 'production';
const secret = process.env.JWT_SECRET;
if (prod && (!secret || secret.length < 32)) throw new Error('JWT_SECRET must be set (32+ characters) in production');

export const env = {
  prod,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/justscale',
  jwtSecret: secret || crypto.randomBytes(48).toString('hex'),
  siteUrl: (process.env.SITE_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, ''),
  corsOrigin: process.env.CORS_ORIGIN || '',
  ga4Id: process.env.GA4_MEASUREMENT_ID || 'G-2T2YWMJ8D6',
  noindex: process.env.SITE_NOINDEX === 'true',
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
  },
  adminEmail: process.env.ADMIN_NOTIFY_EMAIL,
  google: {
    serviceAccount: process.env.GOOGLE_SERVICE_ACCOUNT_JSON,
    ga4PropertyId: process.env.GA4_PROPERTY_ID,
    gscSiteUrl: process.env.GSC_SITE_URL,
  },
};
