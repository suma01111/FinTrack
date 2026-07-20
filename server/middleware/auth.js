import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

export const protect = async (request, _response, next) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    return next(new AppError('Authentication is required', 401));
  }

  try {
    const payload = verifyToken(authorization.slice(7));
    const user = await User.findById(payload.sub);
    if (!user) return next(new AppError('The user belonging to this token no longer exists', 401));
    request.user = user;
    return next();
  } catch {
    return next(new AppError('Your session is invalid or has expired', 401));
  }
};

