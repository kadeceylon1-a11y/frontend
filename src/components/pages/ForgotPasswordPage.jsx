import { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../../services/authService.js';
import AuthSplitLayout from '../auth/AuthSplitLayout.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password • Kade Ceylon', 'Request a password reset link for your account.');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessInfo(null);
    setIsSubmitting(true);

    try {
      const res = await authService.forgotPassword(email.trim());
      setSuccessInfo({
        message:
          res?.message ||
          'If an account exists for that email address, password reset instructions have been issued.'
      });
    } catch (err) {
      setError(err?.message || 'Unable to process password reset request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Reset Your Password"
      subtitle="Enter your registered email address to request a recovery token."
      badgeText="Account Recovery"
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

      {successInfo ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4">
          <div className="flex items-start gap-2.5 text-[#15803D]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <p className="font-extrabold">Reset Instructions Issued</p>
              <p className="leading-relaxed">{successInfo.message}</p>
            </div>
          </div>

          <Link
            to="/reset-password"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6655C8] hover:underline"
          >
            Enter reset token →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-bold text-[#25233A] mb-1.5">
              Registered Email Address <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                <span>Sending Request...</span>
              </>
            ) : (
              <>
                <span>Request Reset Link</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="pt-4 border-t border-[#EAE9F1] flex items-center justify-between text-xs">
        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-bold text-[#747287] hover:text-[#6655C8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
        <Link to="/reset-password" className="font-bold text-[#6655C8] hover:underline">
          Already have a token?
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
