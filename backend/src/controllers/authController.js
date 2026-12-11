import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import User from '../models/User.js';
import { authCookieName } from '../middleware/auth.js';
import { loginSchema } from '../validators/auth.js';

const sessionDurationMs = 8 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  };
}

export async function login(request, response, next) {
  try {
    const { email, password } = loginSchema.parse(request.body);
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true })
      .select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET,
      {
        subject: user.id,
        expiresIn: '8h',
        issuer: 'business-review-flow',
        audience: 'reviewflow-internal',
        algorithm: 'HS256'
      }
    );
    response.cookie(authCookieName, token, { ...cookieOptions(), maxAge: sessionDurationMs });
    response.json({ user: user.toJSON() });
  } catch (error) {
    if (error instanceof ZodError) {
      return response.status(400).json({ error: error.issues[0]?.message || 'Invalid login details.' });
    }
    next(error);
  }
}

export function logout(_request, response) {
  response.clearCookie(authCookieName, cookieOptions());
  response.status(204).end();
}

export function currentUser(request, response) {
  response.json({ user: request.user.toJSON() });
}
