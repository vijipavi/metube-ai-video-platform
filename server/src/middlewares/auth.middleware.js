import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyToken } from "../utils/token.js";

/**
 * Verifies the JWT stored in the HTTP-only `token` cookie and attaches `req.user`.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    throw new ApiError(401, "Authentication required. Please sign in.");
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired session. Please sign in again.");
  }

  const user = await User.findById(decoded.userId);
  if (!user) {
    throw new ApiError(401, "User associated with this session no longer exists.");
  }

  req.user = user;
  next();
});

