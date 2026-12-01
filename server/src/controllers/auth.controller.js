import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { clearAuthCookie, generateToken, setAuthCookie } from "../utils/token.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  subscribersCount: user.subscribersCount,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Registers a new user, hashes their password via User model pre-save hook,
 * and sets an HTTP-only JWT cookie.
 */
export const registerUser = asyncHandler(async (req, res) => {
  const rawName = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const rawUsername =
    typeof req.body?.username === "string"
      ? req.body.username.trim().replace(/^@+/, "").toLowerCase()
      : "";
  const rawEmail =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!rawName || rawName.length < 2 || rawName.length > 60) {
    throw new ApiError(400, "Full name must be between 2 and 60 characters.");
  }

  if (!USERNAME_REGEX.test(rawUsername)) {
    throw new ApiError(
      400,
      "Username must be 3–30 characters using only lowercase letters, numbers, or underscores."
    );
  }

  if (!EMAIL_REGEX.test(rawEmail)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }

  if (password.length < 6 || password.length > 128) {
    throw new ApiError(400, "Password must be between 6 and 128 characters.");
  }

  const existingUser = await User.findOne({
    $or: [{ email: rawEmail }, { username: rawUsername }],
  });

  if (existingUser) {
    if (existingUser.email === rawEmail) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw new ApiError(409, "That channel username is already taken.");
  }

  const user = await User.create({
    name: rawName,
    username: rawUsername,
    email: rawEmail,
    password,
  });

  const token = generateToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    user: serializeUser(user),
  });
});

/**
 * POST /api/auth/login
 * Authenticates an existing user and issues an HTTP-only JWT cookie.
 */
export const loginUser = asyncHandler(async (req, res) => {
  const rawEmail =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!EMAIL_REGEX.test(rawEmail) || !password) {
    throw new ApiError(400, "Valid email and password are required.");
  }

  const user = await User.findOne({ email: rawEmail }).select("+password");

  // Use a generic message so attackers cannot enumerate valid emails
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = generateToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: "Signed in successfully.",
    user: serializeUser(user),
  });
});

/**
 * POST /api/auth/logout
 * Clears the HTTP-only authentication cookie.
 */
export const logoutUser = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Signed out successfully.",
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user attached by `protect` middleware.
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
});

