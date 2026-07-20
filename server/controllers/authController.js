import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { createToken } from '../utils/jwt.js';

const authPayload = (user) => ({ token: createToken(user.id), user: user.toJSON() });

export const register = async (request, response) => {
  const existingUser = await User.exists({ email: request.body.email });
  if (existingUser) throw new AppError('An account with this email already exists', 409);
  const user = await User.create(request.body);
  response.status(201).json({ success: true, data: authPayload(user) });
};

export const login = async (request, response) => {
  const user = await User.findOne({ email: request.body.email }).select('+password');
  if (!user || !(await user.comparePassword(request.body.password))) {
    throw new AppError('Incorrect email or password', 401);
  }
  user.password = undefined;
  response.json({ success: true, data: authPayload(user) });
};

export const getProfile = async (request, response) => {
  response.json({ success: true, data: { user: request.user } });
};

export const updateProfile = async (request, response) => {
  request.user.name = request.body.name;
  await request.user.save();
  response.json({ success: true, data: { user: request.user } });
};

export const changePassword = async (request, response) => {
  const user = await User.findById(request.user.id).select('+password');
  if (!(await user.comparePassword(request.body.currentPassword))) {
    throw new AppError('Current password is incorrect', 401);
  }
  user.password = request.body.newPassword;
  await user.save();
  user.password = undefined;
  response.json({ success: true, message: 'Password changed successfully', data: authPayload(user) });
};

