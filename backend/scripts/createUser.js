import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

const email = process.env.USER_EMAIL?.trim().toLowerCase();
const password = process.env.USER_PASSWORD;
const name = process.env.USER_NAME?.trim();
const role = process.env.USER_ROLE || 'admin';

try {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  if (!name || !email || !password) {
    throw new Error('Set USER_NAME, USER_EMAIL, and USER_PASSWORD before running this script.');
  }
  if (!email.includes('@') || password.length < 12 || password.length > 128) {
    throw new Error('Use a valid email and a password between 12 and 128 characters.');
  }
  if (!['admin', 'sales'].includes(role)) {
    throw new Error('USER_ROLE must be admin or sales.');
  }

  await mongoose.connect(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 10000 });
  const existingUser = await User.exists({ email });
  if (existingUser) throw new Error('A user with that email already exists.');

  const user = await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role
  });
  console.log(`Created ${role} user ${user.email}. No public signup endpoint is available.`);
} catch (error) {
  console.error(`Unable to create internal user: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
