import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Store, Lock, Mail, User, Phone, AlertCircle, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectParam = new URLSearchParams(location.search).get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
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

      navigate(redirectParam || '/customer/returns', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check the provided information.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#F3F0FF] border border-[#DCD6F5] rounded-2xl flex items-center justify-center mx-auto text-[#6655C8] shadow-xs">
            <Store className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#25233A]">Create your Account</h2>
          <p className="text-xs text-[#747287]">
            Join Kade Ceylon to shop and manage return requests
          </p>
        </div>

        {/* Register Form Card */}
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
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Kamal Perera"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Email Address <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="kamal@example.lk"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="0771234567"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Password <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="At least 8 characters"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#25233A] mb-1.5">
                Confirm Password <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#747287] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  placeholder="Repeat password"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs text-[#25233A] bg-white border border-[#EAE9F1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6655C8] focus:border-[#6655C8] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2"
            >
              <span>{isSubmitting ? 'Creating Account...' : 'Register'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="border-t border-[#EAE9F1] pt-4 text-center">
            <p className="text-xs text-[#747287]">
              Already have an account?{' '}
              <Link to="/login" className="text-[#6655C8] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
