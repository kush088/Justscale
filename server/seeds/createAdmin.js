// Creates a superadmin, or resets the password if the email already exists.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import readline from 'readline/promises';
import { connectDB } from '../config/db.js';
import { Admin } from '../models/index.js';
import { email as emailRule, password as passwordRule } from '../validators/index.js';

let { ADMIN_NAME: name, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!email || !password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  name = await rl.question('Name: ');
  email = await rl.question('Email: ');
  password = await rl.question('Password (10+ characters, letters and numbers): ');
  rl.close();
}
try {
  email = emailRule.parse(email);
  const hash = await bcrypt.hash(passwordRule.parse(password), 12);
  await connectDB();
  await Admin.findOneAndUpdate({ email }, { $set: { name: name || 'Admin', password: hash, role: 'superadmin' }, $inc: { tokenVersion: 1 } }, { upsert: true });
  console.log(`Admin ready: ${email}. Sign in at /admin/login`);
} catch (e) {
  console.error(e.issues?.map((i) => i.message).join('; ') || e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
