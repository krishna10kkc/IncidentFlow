import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * Authentication Middleware
 * Checks for token in HTTP-only cookies or Authorization Bearer header
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check Authorization Bearer header first (primary for cross-origin SPAs)
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    // 2. Fallback to HTTP-only cookie
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return errorResponse(
        res,
        401,
        'Not authorized: Access token is missing. Please sign in.'
      );
    }

    // Verify token
    const secret = process.env.JWT_SECRET || 'incidentflow_secret_key_development_only';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return errorResponse(res, 401, 'Your session has expired. Please sign in again.');
      }
      return errorResponse(res, 401, 'Invalid authentication token.');
    }

    // Find active user
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return errorResponse(res, 401, 'User associated with this token no longer exists.');
    }

    if (!user.isActive) {
      return errorResponse(
        res,
        403,
        'Your account has been deactivated. Please contact an administrator.'
      );
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error('[Protect Middleware Error]', error);
    return errorResponse(res, 500, 'Internal authentication verification error.');
  }
};
