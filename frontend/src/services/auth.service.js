import api from './api';

export const authService = {
  /**
   * Register a new user directly
   * @param {Object} userData - { name, email, phone, password, confirmPassword }
   */
  signup: async (userData) => {
    return await api.post('/auth/signup', userData);
  },

  /**
   * Authenticate or register using Google OAuth
   * @param {Object} data - { credential, email, name, picture, googleId }
   */
  googleAuth: async (data) => {
    return await api.post('/auth/google', data);
  },

  /**
   * Login user with credentials
   * @param {Object} credentials - { email, password }
   */
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  /**
   * Request password reset email link (Account enumeration safe)
   * @param {Object} data - { email }
   */
  forgotPassword: async (data) => {
    return await api.post('/auth/forgot-password', data);
  },

  /**
   * Reset password using token from email link
   * @param {Object} data - { token, newPassword, confirmPassword }
   */
  resetPassword: async (data) => {
    return await api.post('/auth/reset-password', data);
  },

  /**
   * Fetch current authenticated user profile
   */
  getMe: async () => {
    return await api.get('/auth/me');
  },

  /**
   * Update profile details (Name, phone, avatar)
   * @param {Object} profileData - { name, phone, avatar }
   */
  updateProfile: async (profileData) => {
    return await api.put('/auth/profile', profileData);
  },

  /**
   * Update password
   * @param {Object} passwordData - { currentPassword, newPassword }
   */
  changePassword: async (passwordData) => {
    return await api.put('/auth/change-password', passwordData);
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      return await api.post('/auth/logout');
    } catch {
      return { success: true };
    }
  }
};
