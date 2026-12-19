import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import KadeCeylonLogo from '../brand/KadeCeylonLogo.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { getPublicMarketplaceUrl, isAdminSubdomain } from '../../utils/portalHost.js';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Activity,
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

export default function AdminLoginPage() {
  useDocumentTitle('Admin Command Sign In • Kade Ceylon', 'Sign in to the Kade Ceylon Operational Administration Portal.');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, verifyLoginOtp, resendLoginOtp, logout, isAuthenticated, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // SMS OTP verification state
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

  const destination = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate(destination.startsWith('/admin') ? destination : '/admin/dashboard', {
        replace: true
      });
    }
  }, [isAuthenticated, isAdmin, destination, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const loginResult = await login({ email: email.trim(), password, portal: 'ADMIN' });

      if (loginResult?.requiresOtp) {
        if (!ADMIN_ROLES.includes(loginResult.role)) {
          setErrorMessage(
            'This portal is restricted to Kade Ceylon administrative personnel. Please use the standard sign-in page.'
          );
          return;
        }
        setOtpChallenge(loginResult);
        setOtpCode('');
        setResendCooldown(30);
        setInfoMessage(`A 6-digit login OTP has been sent via SMS to ${loginResult.maskedPhone}.`);
        return;
      }

      const loggedUser = loginResult?.user || loginResult;
      const role = loggedUser?.role;
      const isAuthorizedAdmin =
        ADMIN_ROLES.includes(role) || Boolean(loggedUser?.isAdmin) || Boolean(loggedUser?.isSuperAdmin);

      if (!isAuthorizedAdmin) {
        await logout();
        setErrorMessage(
          'This portal is restricted to Kade Ceylon administrative personnel. Please use the customer sign-in page.'
        );
        return;
      }

      navigate(destination.startsWith('/admin') ? destination : '/admin/dashboard', {
        replace: true
      });
    } catch (err) {
      setErrorMessage(err?.message || 'Invalid administrative credentials. Please verify and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanedOtp = otpCode.replace(/\D/g, '').trim();
    if (cleanedOtp.length !== 6) {
      setErrorMessage('Please enter the 6-digit OTP code sent to your mobile number.');
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const result = await verifyLoginOtp({
        challengeToken: otpChallenge.challengeToken,
        otp: cleanedOtp
      });

      const loggedUser = result?.user || result;
      const role = loggedUser?.role;
      const isAuthorizedAdmin =
        ADMIN_ROLES.includes(role) || Boolean(loggedUser?.isAdmin) || Boolean(loggedUser?.isSuperAdmin);

      if (!isAuthorizedAdmin) {
        await logout();
        setOtpChallenge(null);
        setErrorMessage(
          'This portal is restricted to Kade Ceylon administrative personnel.'
        );
        return;
      }

      navigate(destination.startsWith('/admin') ? destination : '/admin/dashboard', {
        replace: true
      });
    } catch (err) {
      setErrorMessage(err?.message || 'Invalid or expired OTP code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpChallenge?.challengeToken || resendCooldown > 0 || isResending) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsResending(true);

    try {
      const updated = await resendLoginOtp({ challengeToken: otpChallenge.challengeToken });
      setOtpChallenge(updated);
      setOtpCode('');
      setResendCooldown(30);
      setInfoMessage(`A new 6-digit OTP has been sent via SMS to ${updated.maskedPhone}.`);
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to resend OTP right now.');
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToCredentials = () => {
    setOtpChallenge(null);
    setOtpCode('');
    setErrorMessage('');
    setInfoMessage('');
    setResendCooldown(0);
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto my-auto space-y-6">
        {/* Top Brand & Return Navigation */}
        <div className="flex items-center justify-between">
          {isAdminSubdomain() ? (
            <a href={getPublicMarketplaceUrl('/')} className="inline-flex items-center gap-2 hover:opacity-90">
              <KadeCeylonLogo variant="badge" size="md" />
            </a>
          ) : (
            <Link to="/" className="inline-flex items-center gap-2 hover:opacity-90">
              <KadeCeylonLogo variant="badge" size="md" />
            </Link>
          )}
          {isAdminSubdomain() ? (
            <a
              href={getPublicMarketplaceUrl('/')}
              className="text-xs font-semibold text-[#747287] hover:text-[#6655C8] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Marketplace</span>
            </a>
          ) : (
            <Link
              to="/"
              className="text-xs font-semibold text-[#747287] hover:text-[#6655C8] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Marketplace</span>
            </Link>
          )}
        </div>

        {/* Enterprise Auth Surface Card */}
        <div className="bg-white rounded-3xl border border-[#DCD6F5] shadow-[0_12px_36px_-18px_rgba(37,35,58,0.16)] p-7 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-[#EAE9F1] pb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F0FF] border border-[#DCD6F5] text-[11px] font-bold text-[#6655C8]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{otpChallenge ? 'SMS 2FA Verification' : 'Command Centre Authentication'}</span>
            </span>
            <h1 className="text-2xl font-extrabold text-[#25233A] tracking-tight">
              {otpChallenge ? 'Verify Login OTP' : 'Administrative Sign In'}
            </h1>
            <p className="text-xs text-[#747287] leading-relaxed">
              {otpChallenge
                ? 'Enter the 6-digit verification code delivered to your registered mobile number.'
                : 'Authorized access for Super Admins and Staff Operations on the Kade Ceylon platform.'}
            </p>
          </div>

          {infoMessage && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-semibold flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {otpChallenge ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#6655C8] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-[#25233A]">SMS Verification Code Sent</div>
                  <div className="text-[#747287]">
                    Delivered to <span className="font-mono font-bold text-[#6655C8]">{otpChallenge.maskedPhone}</span> (valid 5 mins)
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-otp" className="block text-xs font-bold text-[#25233A]">
                  6-Digit OTP Code
                </label>
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-center font-mono text-xl font-black tracking-[0.4em] text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otpCode.length !== 6}
                className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying OTP...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify &amp; Enter Command Centre</span>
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
              <div className="space-y-1.5">
                <label htmlFor="admin-email" className="block text-xs font-bold text-[#25233A]">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter administrator email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] placeholder:text-[#747287]/60 focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="admin-password" className="block text-xs font-bold text-[#25233A]">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-semibold text-[#6655C8] hover:text-[#5846B7] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrative password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] placeholder:text-[#747287]/60 focus:outline-none focus:bg-white focus:border-[#6655C8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747287] hover:text-[#6655C8] p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] text-white text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In to Command Centre</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#EAE9F1] flex items-center justify-between text-[11px] text-[#747287]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Activity className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Audit logging &amp; SMS 2FA active</span>
            </span>
            <span className="font-semibold text-[#747287]">Restricted Portal</span>
          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-[#747287] mt-6">
        Kade Ceylon Marketplace Operations · Unified Security &amp; Access Control
      </p>
    </div>
  );
}
