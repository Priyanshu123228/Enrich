import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import {
  Lock,
  Mail,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound
} from 'lucide-react';
import LoadingButton from '../components/auth/LoadingButton';
import AlertMessage from '../components/auth/AlertMessage';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const resetToken = searchParams.get('token') || '';
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestLink = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors([]);
    setSuccessMsg('');

    if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      setSuccessMsg(
        res.message || 'If an account exists with this email address, a password reset link has been sent.'
      );
    } catch (error) {
      setErrorMsg(error.message || 'Unable to send password reset link. Please try again.');
      if (error.errors?.length) {
        setFieldErrors(error.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors([]);
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.resetPassword({
        token: resetToken,
        newPassword,
        confirmPassword
      });

      setSuccessMsg(res.message || 'Your password has been updated successfully! Redirecting to sign in...');
      setIsDone(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (error) {
      setErrorMsg(error.message || 'Failed to update password. Please request a fresh reset link.');
      if (error.errors?.length) {
        setFieldErrors(error.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-sm space-y-7">
        {/* Header Content */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-2 shadow-2xs">
            {isDone ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            ) : resetToken ? (
              <Lock className="w-7 h-7 text-rose-700" />
            ) : (
              <KeyRound className="w-7 h-7 text-rose-700" />
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            {isDone ? 'Password Updated!' : resetToken ? 'Create New Password' : 'Reset Password'}
          </h1>

          <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
            {isDone
              ? 'Your password has been changed. You will be redirected to the sign in page.'
              : resetToken
              ? 'Create a secure new password for your salon account.'
              : 'Enter your registered email and we will send you a password reset link.'}
          </p>
        </div>

        {/* Alerts */}
        <AlertMessage type="error" message={errorMsg} errors={fieldErrors} />
        <AlertMessage type="success" message={successMsg} />

        {!isDone && !resetToken && (
          <form onSubmit={handleRequestLink} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 uppercase tracking-wide">
                Registered Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs sm:text-sm text-stone-900 bg-stone-50/50"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <LoadingButton
              type="submit"
              loading={isSubmitting}
              loadingText="Sending Reset Link..."
              className="bg-rose-700 hover:bg-rose-800 text-white shadow-md shadow-rose-900/15"
            >
              Send Reset Link <ArrowRight className="w-4 h-4 ml-1.5" />
            </LoadingButton>
          </form>
        )}

        {!isDone && resetToken && (
          <form onSubmit={handleUpdatePassword} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 uppercase tracking-wide">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs sm:text-sm text-stone-900 bg-stone-50/50"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1 uppercase tracking-wide">
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs sm:text-sm text-stone-900 bg-stone-50/50"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <LoadingButton
              type="submit"
              loading={isSubmitting}
              loadingText="Updating Password..."
              disabled={newPassword.length < 6 || !confirmPassword}
              className="bg-rose-700 hover:bg-rose-800 text-white shadow-md shadow-rose-900/15"
            >
              Update Password
            </LoadingButton>
          </form>
        )}

        {isDone && (
          <div className="text-center pt-2 space-y-4">
            <Link
              to="/login"
              className="w-full py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center transition-colors shadow-xs"
            >
              Proceed to Sign In <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex items-center justify-between text-xs text-stone-500 pt-3 border-t border-stone-100">
          <Link to="/login" className="text-stone-900 font-bold hover:underline">
            Back to Sign In
          </Link>
          <Link to="/signup" className="text-rose-700 font-bold hover:underline">
            Create New Account
          </Link>
        </div>
      </div>
    </div>
  );
}
