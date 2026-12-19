import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthSplitLayout from '../auth/AuthSplitLayout.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { getMerchantPortalUrl } from '../../utils/portalHost.js';
import {
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  Smartphone,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'SELLER_VERIFICATION_OFFICER',
  'FINANCE_MANAGER',
  'ORDER_MANAGER',
  'CUSTOMER_SUPPORT_OFFICER',
  'MARKETPLACE_STAFF'
];

export default function LoginPage() {
  useDocumentTitle('Sign In • Kade Ceylon', 'Sign in to your Kade Ceylon marketplace account.');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, verifyLoginOtp, resendLoginOtp, logout } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // SMS OTP verification state (for Seller & Admin accounts)
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const fromLocation = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;
  const redirectParam = searchParams.get('redirect') || fromLocation;

  const navigateAfterLogin = async (userRole) => {
    if (ADMIN_ROLES.includes(userRole)) {
      await logout();
      setError('Administrative accounts must sign in through the Admin Portal.');
      return;
    }
    if (userRole === 'SELLER') {
      await logout();
      setError('Merchant accounts must sign in through the Merchant Portal.');
      return;
    }
    if (redirectParam && redirectParam.startsWith('/')) {
      navigate(redirectParam, { replace: true });
    } else {
      navigate('/account', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
        portal: 'PUBLIC'
      });

      if (data?.requiresOtp) {
        setOtpChallenge(data);
        setOtpCode('');
        setResendCooldown(30);
        setInfoMessage(`A 6-digit login verification OTP has been sent via SMS to ${data.maskedPhone}.`);
        return;
      }

      await navigateAfterLogin(data?.user?.role || 'CUSTOMER');
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanedOtp = otpCode.replace(/\D/g, '').trim();
    if (cleanedOtp.length !== 6) {
      setError('Please enter the 6-digit OTP sent to your mobile number.');
      return;
    }

    setError(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      const data = await verifyLoginOtp({
        challengeToken: otpChallenge.challengeToken,
        otp: cleanedOtp
      });
      navigateAfterLogin(data?.user?.role || 'CUSTOMER');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpChallenge?.challengeToken || resendCooldown > 0 || isResending) return;
    setError(null);
    setInfoMessage(null);
    setIsResending(true);

    try {
      const updated = await resendLoginOtp({ challengeToken: otpChallenge.challengeToken });
      setOtpChallenge(updated);
      setOtpCode('');
      setResendCooldown(30);
      setInfoMessage(`A new 6-digit OTP has been sent via SMS to ${updated.maskedPhone}.`);
    } catch (err) {
      setError(err.message || 'Unable to resend OTP right now.');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToCredentials = () => {
    setOtpChallenge(null);
    setOtpCode('');
    setError(null);
    setInfoMessage(null);
    setResendCooldown(0);
  };

  return (
    <AuthSplitLayout
      title={otpChallenge ? 'Verify Login OTP' : 'Welcome Back'}
      subtitle={
        otpChallenge
          ? 'Enter the 6-digit one-time verification code sent to your registered mobile number.'
          : 'Sign in to track orders, manage your bag, and access saved wishlist items.'
      }
    >
      {infoMessage && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {otpChallenge ? (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#6655C8] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-[#25233A]">SMS Verification Required</div>
              <div className="text-[#747287]">
                Code sent to <span className="font-mono font-bold text-[#6655C8]">{otpChallenge.maskedPhone}</span> (valid for 5 mins)
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="login-otp" className="block text-xs font-bold text-[#25233A] mb-1.5">
              6-Digit OTP Code <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="login-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="w-full px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-center font-mono text-xl font-black tracking-[0.4em] text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otpCode.length !== 6}
            className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying OTP...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Verify &amp; Sign In</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={handleBackToCredentials}
              className="inline-flex items-center gap-1 font-semibold text-[#747287] hover:text-[#25233A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResending}
              className="inline-flex items-center gap-1 font-bold text-[#6655C8] hover:underline disabled:text-[#747287] disabled:no-underline"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
              <span>
                {isResending
                  ? 'Sending...'
                  : resendCooldown > 0
                  ? `Resend OTP (${resendCooldown}s)`
                  : 'Resend OTP'}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold text-[#25233A] mb-1.5">
              Email Address <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-bold text-[#25233A]">
                Password <span className="text-[#DC2626]">*</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-bold text-[#6655C8] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747287] hover:text-[#25233A]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="pt-4 border-t border-[#EAE9F1] space-y-2 text-xs text-[#747287]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            New to Kade Ceylon?{' '}
            <Link
              to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
              className="font-extrabold text-[#6655C8] hover:underline"
            >
              Create Account
            </Link>
          </span>
          <Link to="/verify-email" className="font-semibold text-[#747287] hover:text-[#6655C8]">
            Verify Email
          </Link>
        </div>
        <div className="text-[11px] text-[#747287]">
          Selling on Kade Ceylon?{' '}
          {getMerchantPortalUrl('/merchant/login').startsWith('http') ? (
            <a
              href={getMerchantPortalUrl('/merchant/login')}
              className="font-bold text-[#6655C8] hover:underline"
            >
              Sign in at Merchant Portal
            </a>
          ) : (
            <Link to="/merchant/login" className="font-bold text-[#6655C8] hover:underline">
              Sign in at Merchant Portal
            </Link>
          )}
        </div>
      </div>
    </AuthSplitLayout>
  );
}
