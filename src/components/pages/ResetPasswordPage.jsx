import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../../services/authService.js';
import AuthSplitLayout from '../auth/AuthSplitLayout.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { Lock, KeyRound, AlertCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

export default function ResetPasswordPage() {
  useDocumentTitle('Set New Password • Kade Ceylon', 'Set a new password using your reset token.');
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError('Please enter the reset token issued to your email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword({ token: token.trim(), newPassword });
      setDone(true);
    } catch (err) {
      setError(err?.message || 'Reset failed. Your token may have expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Choose New Password"
      subtitle="Enter your recovery token and choose a secure new password."
      badgeText="Security Reset"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {done ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4 text-xs">
          <div className="flex items-start gap-2.5 text-[#15803D]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Password Updated Successfully</p>
              <p className="mt-1 leading-relaxed">
                You can now sign in to Kade Ceylon with your new password.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white font-extrabold"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-token" className="block text-xs font-bold text-[#25233A] mb-1.5">
              Recovery Token <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reset-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste recovery token"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm font-mono text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reset-pass" className="block text-xs font-bold text-[#25233A] mb-1.5">
              New Password <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reset-pass"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-pass-confirm"
              className="block text-xs font-bold text-[#25233A] mb-1.5"
            >
              Confirm New Password <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reset-pass-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Save New Password</span>
            )}
          </button>
        </form>
      )}
    </AuthSplitLayout>
  );
}
