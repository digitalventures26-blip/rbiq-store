import { firebaseAuth } from '../config/firebaseAdmin.js';
import { syncUserFromToken } from '../services/userService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Requires "Authorization: Bearer <Firebase ID token>". Sets req.auth (verified token) and req.user (DB record).
export const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in to continue.', 'AUTH_REQUIRED');

  let decoded;
  try {
    decoded = await firebaseAuth.verifyIdToken(token);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again.', 'AUTH_INVALID');
  }

  const user = await syncUserFromToken(decoded);
  if (user.status === 'blocked') throw new ApiError(403, 'This account has been disabled.', 'ACCOUNT_BLOCKED');

  req.auth = decoded;
  req.user = user;
  next();
});

// Role comes from MongoDB only. Use after authenticate, e.g. router.use(authenticate, requireRole('admin')).
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to do that.', 'FORBIDDEN'));
    }
    return next();
  };

// A verified phone number (from the signed token, not the request body) is mandatory before ordering.
export const requireVerifiedPhone = (req, res, next) => {
  if (!req.auth?.phone_number) {
    return next(new ApiError(403, 'Please verify your mobile number before placing an order.', 'PHONE_NOT_VERIFIED'));
  }
  return next();
};