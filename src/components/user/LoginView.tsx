import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import { User } from '../../types';

interface LoginViewProps {
  onBack: () => void;
  onGoToSignUp: () => void;
  onLoginSuccess: (user: User, loanLimit: number) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onBack,
  onGoToSignUp,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      if (password !== 'Maebadali') {
        setError('Incorrect Admin password. (Password: Maebadali)');
        return;
      }
    }

    setLoading(true);

    try {
      const res = await ApiService.login(email.trim(), password);
      onLoginSuccess(res.user, res.loanLimit);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoniepointLogo size="sm" />
          <div className="w-7"></div>
        </div>

        {/* Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Login to your account
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative flex items-center">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </span>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full fintech-input pl-12"
                required
              />
            </div>
          </div>

          <div>
            <div className="relative flex items-center">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full fintech-input pl-12 pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 flex items-center justify-center p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex justify-end mt-2">
              <button
                type="button"
                className="text-xs font-semibold text-[#0066FF] hover:underline"
                onClick={() => alert('Demo password reset link simulated.')}
              >
                Forgot Password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full fintech-btn-primary text-base shadow-lg shadow-blue-500/20"
          >
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div className="text-center pt-6 pb-2 text-sm text-slate-600">
        Don't have an account?{' '}
        <button
          onClick={onGoToSignUp}
          className="font-bold text-[#0066FF] hover:underline"
        >
          Sign Up
        </button>
      </div>
    </div>
  );
};
