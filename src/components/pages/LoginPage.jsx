import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Store, Lock, Mail, AlertCircle, ArrowRight, ShieldCheck, User } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectParam = new URLSearchParams(location.search).get('redirect');
  const from = location.state?.from?.pathname || redirectParam || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password
      });

      const userRole = result?.user?.role;
      if (from) {
        navigate(from, { replace: true });
      } else if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
        navigate('/admin/seller-applications', { replace: true });
      } else if (userRole === 'SELLER') {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/customer/returns', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = (email, password) => {
    setFormData({ email, password });
    setError(null);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#F3F0FF] border border-[#DCD6F5] rounded-2xl flex items-center justify-center mx-auto text-[#6655C8] shadow-xs">
            <Store className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#25233A]">Sign in to Kade Ceylon</h2>
          <p className="text-xs text-[#747287]">
            Enter your credentials to access your marketplace account
          </p>
        </div>

        {/* Demo Fast-Fill Bar */}
        <div className="bg-[#F8F8FC] border border-[#EAE9F1] rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#747287] uppercase tracking-wider">
              Quick Test Credentials
            </span>
            <span className="text-[10px] text-[#6655C8] font-medium bg-[#F3F0FF] px-2 py-0.5 rounded-full border border-[#DCD6F5]">
              Real Database
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleDemoFill('admin@kadeceylon.lk', 'Admin@123456')}
              className="text-[11px] px-2.5 py-1 bg-white border border-[#EAE9F1] hover:border-[#6655C8] text-[#25233A] rounded-lg transition-all flex items-center space-x-1"
            >
              <ShieldCheck className="w-3 h-3 text-[#6655C8]" />
              <span>Super Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('customer@clicklanka.local', 'ChangeMe_Customer_2026!')}
              className="text-[11px] px-2.5 py-1 bg-white border border-[#EAE9F1] hover:border-[#6655C8] text-[#25233A] rounded-lg transition-all flex items-center space-x-1"
            >
              <User className="w-3 h-3 text-[#747287]" />
              <span>Customer Demo</span>
            </button>
          </div>
        </div>

        {/* Login Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xs border border-[#EAE9F1] space-y-5">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-[#DC2626] rounded-xl p-3.5 text-xs flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="border-t border-[#EAE9F1] pt-4 text-center">
            <p className="text-xs text-[#747287]">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-[#6655C8] font-semibold hover:underline">
                Register as a Customer
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
