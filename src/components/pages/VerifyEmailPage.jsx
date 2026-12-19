import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../../services/authService.js';
import AuthSplitLayout from '../auth/AuthSplitLayout.jsx';
import useDocumentTitle from '../../utils/useDocumentTitle.js';
import { KeyRound, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

export default function VerifyEmailPage() {
  useDocumentTitle('Verify Email • Kade Ceylon', 'Verify your Kade Ceylon account email address.');
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';

  const [token, setToken] = useState(initialToken);
  const [status, setStatus] = useState(initialToken ? 'verifying' : 'idle'); // idle | verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!initialToken) return;
    let active = true;

    async function runAutoVerify() {
      try {
        const res = await authService.verifyEmail(initialToken);
        if (!active) return;
        setStatus('success');
        setMessage(res?.message || 'Your email address is now verified.');
      } catch (err) {
        if (!active) return;
        setStatus('error');
        setMessage(err?.message || 'Verification failed or token expired.');
      }
    }

    runAutoVerify();
    return () => {
      active = false;
    };
  }, [initialToken]);

  const handleManualVerify = async (e) => {
    e.preventDefault();
    if (!token.trim()) return;
    setStatus('verifying');
    setMessage('');
    try {
      const res = await authService.verifyEmail(token.trim());
      setStatus('success');
      setMessage(res?.message || 'Your email address is now verified.');
    } catch (err) {
      setStatus('error');
      setMessage(err?.message || 'Verification failed. Please double-check your token.');
    }
  };

  return (
    <AuthSplitLayout
      title="Email Verification"
      subtitle="Confirm your email address to activate full marketplace ordering and reviews."
      badgeText="Account Confirmation"
    >
      {status === 'verifying' && (
        <div className="rounded-2xl bg-[#F3F0FF] border border-[#DCD6F5] p-5 flex items-center gap-3 text-xs font-bold text-[#6655C8]">
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          <span>Verifying your confirmation token...</span>
        </div>
      )}

      {status === 'success' && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4 text-xs">
          <div className="flex items-start gap-2.5 text-[#15803D]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Verification Complete</p>
              <p className="mt-1 leading-relaxed">{message}</p>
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
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {status !== 'success' && (
        <form onSubmit={handleManualVerify} className="space-y-4">
          <div>
            <label htmlFor="verify-token" className="block text-xs font-bold text-[#25233A] mb-1.5">
              Verification Token
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#747287] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="verify-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste email verification token"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F8FC] border border-[#EAE9F1] text-sm font-mono text-[#25233A] focus:outline-none focus:bg-white focus:border-[#6655C8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={status === 'verifying'}
            className="w-full py-3 rounded-xl bg-[#6655C8] hover:bg-[#5846B7] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Verify Email Address</span>
          </button>
        </form>
      )}

      <div className="pt-4 border-t border-[#EAE9F1] text-xs text-[#747287]">
        <Link to="/login" className="font-bold text-[#6655C8] hover:underline">
          Return to Sign In
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
