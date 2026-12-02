import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    typeof window !== 'undefined' && window.localStorage ? localStorage.getItem('token') || null : null
  );
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state by verifying saved token
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        try {
          const res = await authService.getMe();
          if (res?.data) {
            setUser(res.data);
          } else {
            // Token invalid or expired
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.error('Session expired or invalid token:', error.message);
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  /**
   * Log in user and persist token
   */
  /**
   * Authenticate or register via Google OAuth
   */
  const googleLogin = async (googlePayload) => {
    setIsLoading(true);
    try {
      const res = await authService.googleAuth(googlePayload);
      const { user: userData, token: jwtToken, isNewUser } = res.data;

      localStorage.setItem('token', jwtToken);
      setToken(jwtToken);
      setUser(userData);
      return { success: true, user: userData, token: jwtToken, isNewUser, message: res.message };
    } catch (error) {
      return {
        success: false,
        statusCode: error.statusCode || error.response?.status,
        message: error.message || 'Google sign-in failed. Please try again.',
        errors: error.errors || []
      };
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials) => {
    setIsLoading(true);
    try {
      const res = await authService.login(credentials);
      const { user: userData, token: jwtToken } = res.data;

      localStorage.setItem('token', jwtToken);
      setToken(jwtToken);
      setUser(userData);
      return { success: true, user: userData, token: jwtToken };
    } catch (error) {
      return {
        success: false,
        statusCode: error.statusCode || error.response?.status,
        message: error.message || 'Login failed. Please check your credentials.',
        errors: error.errors || [],
        data: error.data || error.response?.data?.data
      };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register a new user and establish session directly
   */
  const signup = async (userData) => {
    setIsLoading(true);
    try {
      const res = await authService.signup(userData);
      if (res?.data?.token) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
      }
      return {
        success: true,
        message: res.message || 'Account created successfully!',
        data: res.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Signup failed. Please check your details.',
        errors: error.errors || []
      };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Log out user
   */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout warning:', err.message);
    } finally {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  };

  /**
   * Update profile details
   */
  const updateUserProfile = async (profileData) => {
    try {
      const res = await authService.updateProfile(profileData);
      setUser(res.data);
      return { success: true, user: res.data };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to update profile',
        errors: error.errors || []
      };
    }
  };

  /**
   * Change user password
   */
  const changeUserPassword = async (passwordData) => {
    try {
      await authService.changePassword(passwordData);
      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to change password',
        errors: error.errors || []
      };
    }
  };

  /**
   * Refresh current user profile
   */
  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res?.data) setUser(res.data);
    } catch (err) {
      console.error('Failed to refresh user:', err.message);
    }
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    googleLogin,
    signup,
    logout,
    updateUserProfile,
    changeUserPassword,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
