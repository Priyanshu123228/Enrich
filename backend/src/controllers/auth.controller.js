import crypto from 'crypto';
import { User } from '../models/User.js';
import { emailService } from '../services/email.service.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Format user payload without sensitive fields
 */
const formatUserResponse = (user) => {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    authProvider: user.authProvider || (user.googleId ? 'google' : 'local'),
    role: user.role,
    status: user.status || (user.isActive ? 'active' : 'suspended'),
    isEmailVerified: user.isEmailVerified !== false,
    isPhoneVerified: !!user.isPhoneVerified,
    avatar: user.avatar,
    isActive: user.isActive,
    isVerified: user.isVerified !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

/**
 * @desc    Register a new customer account directly (no OTP gate)
 * @route   POST /api/v1/auth/signup | POST /api/v1/auth/register
 * @access  Public
 */
export const signup = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const trimmedPhone = phone ? phone.trim() : undefined;

  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      ...(trimmedPhone ? [{ phone: trimmedPhone }] : [])
    ]
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw new ApiError(409, 'An account with this email address already exists');
    }
    if (trimmedPhone && existingUser.phone === trimmedPhone) {
      throw new ApiError(409, 'An account with this phone number already exists');
    }
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    ...(trimmedPhone ? { phone: trimmedPhone } : {}),
    password,
    role: 'customer',
    status: 'active',
    isEmailVerified: true,
    isVerified: true,
    isPhoneVerified: false,
    isActive: true
  });

  emailService.sendWelcomeEmail(user).catch((err) => {
    console.warn('Welcome email notice:', err.message);
  });

  const token = user.generateAccessToken();

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        user: formatUserResponse(user),
        token
      },
      'Account created successfully. Welcome to Enrich Salon!'
    )
  );
});

/**
 * @desc    Authenticate user and get JWT token
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const identifier = email.toLowerCase().trim();
  const digitsOnly = identifier.replace(/\D/g, '');
  const tenDigitPhone = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : null;

  const user = await User.findOne({
    $or: [
      { email: identifier },
      { phone: identifier },
      ...(tenDigitPhone ? [{ phone: tenDigitPhone }, { phone: `+91${tenDigitPhone}` }] : [])
    ]
  }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid credentials: User not found');
  }

  if (user.status === 'suspended' || !user.isActive) {
    throw new ApiError(403, 'Your account has been suspended or deactivated. Please contact support.');
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials: Incorrect password');
  }

  const token = user.generateAccessToken();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: formatUserResponse(user),
        token
      },
      'Logged in successfully'
    )
  );
});

/**
 * @desc    Forgot Password (Sends tokenized reset link via email - account enumeration safe)
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const genericMessage =
    'If an account exists with this email address, a password reset link has been sent.';

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    return res.status(200).json(new ApiResponse(200, { email: normalizedEmail }, genericMessage));
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiryMinutes = 30;

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const clientBaseUrl = (process.env.CLIENT_URL || 'https://www.enrichbeautysikar.in')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
  const resetUrl = `${clientBaseUrl}/reset-password?token=${rawToken}`;

  await emailService.sendPasswordResetLinkEmail(user, resetUrl, expiryMinutes);

  return res.status(200).json(new ApiResponse(200, { email: normalizedEmail }, genericMessage));
});

/**
 * @desc    Reset Password using tokenized email reset link
 * @route   POST /api/v1/auth/reset-password
 * @access  Public
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, resetToken, newPassword } = req.body;
  const effectiveToken = (token || resetToken || '').toString().trim();

  if (!effectiveToken) {
    throw new ApiError(400, 'A valid password reset token is required.');
  }

  const tokenHash = crypto.createHash('sha256').update(effectiveToken).digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() }
  }).select('+password +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired. Please request a new link.');
  }

  user.password = newPassword;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, null, 'Your password has been reset successfully. You can now log in.')
  );
});

/**
 * @desc    Get currently logged in user profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(
    new ApiResponse(200, formatUserResponse(req.user), 'User profile fetched successfully')
  );
});

/**
 * @desc    Update user profile (Name, phone, avatar)
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = req.user;

  if (phone && phone !== user.phone) {
    const existingPhone = await User.findOne({ phone, _id: { $ne: user._id } });
    if (existingPhone) {
      throw new ApiError(409, 'This phone number is already registered to another account');
    }
    user.phone = phone;
  }

  if (name) user.name = name;
  if (avatar) user.avatar = avatar;

  await user.save();

  return res.status(200).json(
    new ApiResponse(200, formatUserResponse(user), 'Profile updated successfully')
  );
});

/**
 * @desc    Change password
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.isPasswordCorrect(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password does not match');
  }

  user.password = newPassword;
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, null, 'Password changed successfully')
  );
});

/**
 * @desc    Logout user
 * @route   POST /api/v1/auth/logout
 * @access  Public / Private
 */
export const logout = asyncHandler(async (req, res) => {
  return res.status(200).json(
    new ApiResponse(200, null, 'Logged out successfully')
  );
});

/**
 * @desc    Authenticate or Sign Up via Google OAuth
 * @route   POST /api/v1/auth/google
 * @access  Public
 */
export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential || typeof credential !== 'string' || credential.trim().length === 0) {
    throw new ApiError(400, 'Google OAuth credential ID token is required');
  }

  let googleId;
  let email;
  let name;
  let picture;

  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential.trim())}`);
    const payload = await response.json();

    if (!response.ok || !payload.email) {
      const reason = payload.error_description || payload.error || response.statusText;
      console.warn('Google token verification rejected by provider:', reason);
      throw new ApiError(401, 'Invalid or expired Google authentication credential');
    }

    if (payload.email_verified !== 'true' && payload.email_verified !== true) {
      throw new ApiError(403, 'Your Google email address has not been verified by Google');
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      throw new ApiError(500, 'Google OAuth is not configured on the server');
    }
    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      console.warn('Google token audience mismatch:', payload.aud);
      throw new ApiError(401, 'Google credential was issued for a different client ID');
    }

    googleId = payload.sub;
    email = payload.email.toLowerCase().trim();
    name = payload.name?.trim() || 'Google Client';
    picture = payload.picture || '';
  } catch (tokenErr) {
    if (tokenErr instanceof ApiError) throw tokenErr;
    throw new ApiError(401, `Google token verification failed: ${tokenErr.message}`);
  }

  let user = await User.findOne({
    $or: [
      { googleId },
      { email }
    ]
  });

  let isNewUser = false;

  if (user) {
    if (!user.isActive || user.status === 'suspended') {
      throw new ApiError(403, 'Account is suspended or inactive');
    }
    if (!user.googleId) {
      user.googleId = googleId;
    }
    if (picture && (!user.avatar?.url || user.avatar.url.includes('placeholder'))) {
      user.avatar = { url: picture, public_id: '' };
    }
    user.isEmailVerified = true;
    if (!user.authProvider || user.authProvider === 'local') {
      user.authProvider = 'google';
    }
    await user.save();
  } else {
    isNewUser = true;
    user = await User.create({
      name,
      email,
      googleId,
      authProvider: 'google',
      avatar: { url: picture, public_id: '' },
      role: 'customer',
      status: 'active',
      isEmailVerified: true,
      isVerified: true,
      isPhoneVerified: false,
      isActive: true
    });
  }

  const token = user.generateAccessToken();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: formatUserResponse(user),
        token,
        isNewUser
      },
      isNewUser ? 'Welcome to Enrich Salon! Account created with Google.' : 'Welcome back! Signed in with Google.'
    )
  );
});
