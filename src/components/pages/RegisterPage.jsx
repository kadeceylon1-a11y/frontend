import { useState } from 'react';
import { useNavigate, Link, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthSplitLayout from '../auth/AuthSplitLayout.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import {
  Lock,
  Mail,
  User,
  Phone,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Store
} from 'lucide-react';

export default function RegisterPage() {
  useDocumentTitle('Create Account • Kade Ceylon', 'Register for free to shop across Sri Lanka.');
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fromLocation = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;
  const redirectParam = searchParams.get('redirect') || fromLocation;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        password: formData.password
      });
      navigate(redirectParam || '/account', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please review your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Create Account"
      subtitle="Join Kade Ceylon to collect promo vouchers, track parcels, and save favorites."
      badgeText="Join Kade Ceylon"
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-bold text-[#25233A] mb-1">
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Nimal Perera"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-bold text-[#25233A] mb-1">
            Email Address <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-email"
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
          <label htmlFor="reg-phone" className="block text-xs font-bold text-[#25233A] mb-1">
            Mobile Number (Optional)
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="0771234567"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-bold text-[#25233A] mb-1">
              Password <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Min. 8 chars"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#747287] hover:text-[#25233A]"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-confirm-password"
              className="block text-xs font-bold text-[#25233A] mb-1"
            >
              Confirm Password <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder="Repeat password"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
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
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Customer Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-[#EAE9F1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#747287]">
        <span>
          Already registered?{' '}
          <Link
            to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
            className="font-extrabold text-[#6655C8] hover:underline"
          >
            Sign In
          </Link>
        </span>
        <Link
          to="/seller/onboarding"
          className="inline-flex items-center gap-1 font-bold text-[#25233A] hover:text-[#6655C8]"
        >
          <Store className="w-3.5 h-3.5 text-[#6655C8]" />
          Become a Merchant
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
