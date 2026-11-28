import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Mail, Lock, LogIn, Shield, Wrench, UserCheck, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import ApiConfigBanner from '../components/ApiConfigBanner';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    location.state?.from?.pathname &&
    location.state.from.pathname !== '/login' &&
    location.state.from.pathname !== '/register'
      ? location.state.from.pathname
      : '/dashboard';

  const executeLogin = async (loginEmail, loginPassword) => {
    const cleanEmail = (loginEmail || '').trim().toLowerCase();
    if (!cleanEmail || !loginPassword) {
      const msg = 'Please enter both email and password.';
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');
      await login({ email: cleanEmail, password: loginPassword });
      toast.success('Signed in successfully!');
      navigate(from, { replace: true });
    } catch (err) {
      let friendlyMsg = 'Login failed. Please check your credentials.';

      if (!err.response) {
        friendlyMsg =
          'Unable to connect to the backend API server. If hosted on Render, the free-tier service may take 20–30 seconds to wake up from idle mode. Please retry shortly.';
      } else if (typeof err.response.data === 'string' && err.response.data.includes('<html')) {
        friendlyMsg =
          'Received HTML instead of JSON from backend API. Please verify the backend service is up at ' +
          getEffectiveApiUrl();
      } else if (err.response.status === 401) {
        friendlyMsg =
          err.response.data?.message || 'Invalid email or password. Please verify your credentials.';
      } else if (err.response.status === 403) {
        friendlyMsg =
          err.response.data?.message || 'Your account has been deactivated. Please contact an administrator.';
      } else if (err.response.data?.message) {
        friendlyMsg = err.response.data.message;
      }

      setErrorMessage(friendlyMsg);
      toast.error(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeLogin(email, password);
  };

  // Demo credential one-click helper
  const handleQuickDemo = (demoEmail, demoPassword, autoLogin = false) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage('');
    if (autoLogin) {
      executeLogin(demoEmail, demoPassword);
    } else {
      toast.success(`Loaded credentials for ${demoEmail}`);
    }
  };

  return (
    <div>
      <ApiConfigBanner />

      <div className="mb-6 text-center">
        <h3 className="text-xl font-bold text-slate-900">Welcome back</h3>
        <p className="text-xs text-slate-500 mt-1">
          Sign in to your IncidentFlow organization workspace
        </p>
      </div>

      {/* Inline Error Banner if login fails */}
      {errorMessage && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-rose-800 flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1 text-xs">
            <span className="font-semibold">Sign in error: </span>
            {errorMessage}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Email address
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="name@example.com"
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Password
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Lock className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="••••••••"
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-10 text-xs text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center space-x-2 rounded-lg bg-indigo-600 py-2.5 px-4 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 transition-colors"
        >
          {loading ? (
            <>
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </>
          )}
        </button>
      </form>

      {/* Demo Credentials Quick-Fill (For Interviews & Portfolio Review) */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-2.5">
          One-Click Demo Roles (Instant Evaluation)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {/* Admin Role */}
          <div className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-2 text-center transition-all hover:border-indigo-300 hover:bg-indigo-50/50">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('admin@incidentflow.io', 'Admin@12345', false)}
              className="flex flex-col items-center w-full focus:outline-none"
            >
              <Shield className="w-4 h-4 text-rose-500 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">Admin</span>
              <span className="text-[9px] text-slate-400">Full Access</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('admin@incidentflow.io', 'Admin@12345', true)}
              className="mt-1.5 inline-flex items-center justify-center text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              <span>Instant Login</span>
              <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
            </button>
          </div>

          {/* Technician Role */}
          <div className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-2 text-center transition-all hover:border-indigo-300 hover:bg-indigo-50/50">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('alex.tech@incidentflow.io', 'Tech@12345', false)}
              className="flex flex-col items-center w-full focus:outline-none"
            >
              <Wrench className="w-4 h-4 text-amber-500 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">Technician</span>
              <span className="text-[9px] text-slate-400">Workload</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('alex.tech@incidentflow.io', 'Tech@12345', true)}
              className="mt-1.5 inline-flex items-center justify-center text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              <span>Instant Login</span>
              <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
            </button>
          </div>

          {/* Reporter Role */}
          <div className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-2 text-center transition-all hover:border-indigo-300 hover:bg-indigo-50/50">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('sarah.reporter@incidentflow.io', 'Report@12345', false)}
              className="flex flex-col items-center w-full focus:outline-none"
            >
              <UserCheck className="w-4 h-4 text-blue-500 mb-1" />
              <span className="text-[11px] font-bold text-slate-800">Reporter</span>
              <span className="text-[9px] text-slate-400">Tickets</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('sarah.reporter@incidentflow.io', 'Report@12345', true)}
              className="mt-1.5 inline-flex items-center justify-center text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              <span>Instant Login</span>
              <ArrowRight className="w-2.5 h-2.5 ml-0.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 text-center">
        <p className="text-xs text-slate-500">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Register new account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
