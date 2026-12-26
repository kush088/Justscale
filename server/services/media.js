import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env, SERVER_DIR } from '../config/env.js';
import { HttpError } from '../utils/helpers.js';

export const UPLOAD_DIR = path.join(SERVER_DIR, 'uploads');
export const cloudinaryConfigured = () => Object.values(env.cloudinary).every(Boolean);
if (cloudinaryConfigured()) cloudinary.config({ ...env.cloudinary, secure: true });

const WIDTHS = [480, 960, 1600];

export async function saveImage(file) {
  let meta;
  try { meta = await sharp(file.buffer).metadata(); } catch { throw new HttpError(400, `${file.originalname} is not a valid image`); }
  if (!['jpeg', 'png', 'webp', 'avif', 'gif'].includes(meta.format) && !(meta.format === 'heif' && meta.compression === 'av1')) {
    throw new HttpError(400, 'Only JPG, PNG, WebP, AVIF and GIF images are allowed');
  }
  const master = await sharp(file.buffer).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const info = { originalName: file.originalname.slice(0, 150), width: master.info.width, height: master.info.height, bytes: master.info.size };

  if (cloudinaryConfigured()) {
    const up = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: 'justscale' }, (e, r) => (e ? reject(e) : resolve(r))).end(master.data);
    });
    return { ...info, url: up.secure_url, publicId: up.public_id, provider: 'cloudinary' };
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const id = crypto.randomBytes(10).toString('hex');
  for (const w of WIDTHS) {
    const buf = w === 1600 ? master.data : await sharp(master.data).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    await fs.writeFile(path.join(UPLOAD_DIR, `${id}-w${w}.webp`), buf);
  }
  return { ...info, url: `/uploads/${id}-w1600.webp`, publicId: id, provider: 'local' };
}

export async function removeImage(media) {
  if (media.provider === 'cloudinary') await cloudinary.uploader.destroy(media.publicId);
  else await Promise.all(WIDTHS.map((w) => fs.rm(path.join(UPLOAD_DIR, `${path.basename(media.publicId)}-w${w}.webp`), { force: true })));
}
