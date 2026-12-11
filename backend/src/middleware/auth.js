import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authCookieName = 'reviewflow_session';

export async function authenticate(request, response, next) {
  const token = request.cookies?.[authCookieName];
  if (!token) return response.status(401).json({ error: 'Authentication required.' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'business-review-flow',
      audience: 'reviewflow-internal'
    });
    const user = await User.findOne({ _id: payload.sub, isActive: true })
      .select('_id name email role');
    if (!user) return response.status(401).json({ error: 'Authentication required.' });
    request.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return response.status(401).json({ error: 'Authentication required.' });
    }
    next(error);
  }
}

export function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return response.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}
