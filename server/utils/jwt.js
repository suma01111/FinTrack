import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const createToken = (userId) => jwt.sign({ sub: userId }, env.JWT_SECRET, {
  expiresIn: env.JWT_EXPIRES_IN,
  issuer: 'fintrack-api',
  audience: 'fintrack-client',
});

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET, {
  issuer: 'fintrack-api',
  audience: 'fintrack-client',
});

