import React, { useState } from 'react';
import { 
  Building2, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Users, 
  KeyRound,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup' | 'forgot';
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  initialMode = 'signin' 
}) => {
  const { login, register, resetPassword } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'reset'>(initialMode);
  
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        if (!email || !password) {
          setErrorMsg('Please enter both email and password.');
          setIsLoading(false);
          return;
        }
        await login(email, role);
        onClose();
      } else if (mode === 'signup') {
        if (!name || !email || !businessName || !password) {
          setErrorMsg('All fields are required.');
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters.');
          setIsLoading(false);
          return;
        }
        await register(name, email, businessName);
        onClose();
      } else if (mode === 'forgot') {
        if (!email) {
          setErrorMsg('Please enter your registered email address.');
          setIsLoading(false);
          return;
        }
        await resetPassword(email);
        setSuccessMsg(`A password reset link has been dispatched to ${email}`);
        setTimeout(() => setMode('signin'), 3000);
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoRole: UserRole) => {
    setIsLoading(true);
    await login(demoEmail, demoRole);
    setIsLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div 
        id="auth-modal"
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          id="close-auth-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-8 pb-4 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900 text-white mb-3 shadow-md shadow-slate-900/10">
            <Building2 className="w-7 h-7 text-emerald-400" />
          </div>

          <div className="mb-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 mb-1">
              <span className="font-mono font-black text-xs text-slate-900 tracking-wider">BILLBOSS</span>
              <span className="text-slate-300">•</span>
              <span className="text-[11px] font-semibold text-emerald-700">Smart Billing. simple Business.</span>
            </div>
          </div>
          
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {mode === 'signin' && 'Sign in to BILLBOSS'}
            {mode === 'signup' && 'Create your BILLBOSS Account'}
            {mode === 'forgot' && 'Reset Your Password'}
          </h2>
          
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'signin' && 'Access invoices, inventory, billing and analytics'}
            {mode === 'signup' && 'Start your 14-day free trial. No card required.'}
            {mode === 'forgot' && 'Enter your email to receive recovery instructions'}
          </p>
        </div>

        {/* Quick Demo Logins for Instant Evaluation */}
        {mode === 'signin' && (
          <div className="px-8 mb-4">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick 1-Click Demo Logins
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="quick-login-admin"
                  type="button"
                  onClick={() => handleQuickDemo('yogeshjadhao0345@gmail.com', 'admin')}
                  className="flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 bg-white text-slate-800 border border-slate-200 rounded-lg hover:border-slate-400 hover:shadow-xs transition-all text-center"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  Owner (Admin)
                </button>
                <button
                  id="quick-login-staff"
                  type="button"
                  onClick={() => handleQuickDemo('sarah.miller@billboss.io', 'staff')}
                  className="flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 bg-white text-slate-800 border border-slate-200 rounded-lg hover:border-slate-400 hover:shadow-xs transition-all text-center"
                >
                  <Users className="w-3.5 h-3.5 text-sky-600" />
                  Staff Member
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 pt-2 space-y-4">
          {errorMsg && (
            <div className="p-3 text-xs bg-rose-50 text-rose-700 border border-rose-200 rounded-xl">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {successMsg}
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="signup-name-input"
                    type="text"
                    required
                    placeholder="e.g. Johnathan Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Name</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="signup-business-name-input"
                    type="text"
                    required
                    placeholder="e.g. Acme Tech Solutions"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="auth-email-input"
                type="email"
                required
                placeholder="name@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="auth-password-input"
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all"
                />
              </div>
            </div>
          )}

          {mode === 'signin' && (
            <div className="pt-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Sign in as Role:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all ${
                    role === 'admin'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Admin / Owner
                </button>
                <button
                  type="button"
                  onClick={() => setRole('staff')}
                  className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all ${
                    role === 'staff'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Employee / Staff
                </button>
              </div>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
          >
            {isLoading ? (
              <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {mode === 'signin' && 'Sign In to Dashboard'}
                {mode === 'signup' && 'Create Account & Continue'}
                {mode === 'forgot' && 'Send Recovery Email'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer switch */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-600">
          {mode === 'signin' ? (
            <span>
              Don't have an account yet?{' '}
              <button
                id="switch-to-signup-btn"
                type="button"
                onClick={() => { setMode('signup'); setErrorMsg(''); setSuccessMsg(''); }}
                className="font-bold text-slate-900 hover:underline"
              >
                Sign up free
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <button
                id="switch-to-signin-btn"
                type="button"
                onClick={() => { setMode('signin'); setErrorMsg(''); setSuccessMsg(''); }}
                className="font-bold text-slate-900 hover:underline"
              >
                Sign In
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
