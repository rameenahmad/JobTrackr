import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLeftPanel from '../components/auth/AuthLeftPanel';
import { useAuthStore } from '../store/useAuthStore';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signup, login, isLoading, error: authError, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSignup = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    
    const success = await signup(email, password, name);
    if (success) {
      // Because Supabase API sometimes doesn't log you in directly on signup (depending on email confirmation),
      // we try to log them in directly.
      const loggedIn = await login(email, password);
      if (loggedIn) navigate('/');
      else navigate('/login');
    }
  };

  return (
    <div className="flex min-h-screen font-sans">
      {/* Left Panel */}
      <AuthLeftPanel />

      {/* Right Panel — Form */}
      <div className="flex flex-col justify-center items-center w-full lg:w-[480px] flex-shrink-0 bg-white px-8 py-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold text-slate-900 mb-1">Create an Account</h1>
          <p className="text-slate-500 mb-8">Sign up to track your applications</p>

          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
              />
              {password.length > 0 && <PasswordStrength password={password} />}
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
              {authError && <p className="text-xs text-red-500 mt-1">{authError}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2.5 rounded-lg transition-colors mt-2"
            >
              {isLoading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 hover:underline font-medium">
              Log In
            </Link>
          </div>

          <hr className="my-6 border-slate-100" />

          <div className="text-center text-xs text-slate-500">
            Secure signup via Supabase JWT
          </div>
        </div>
      </div>
    </div>
  );
}

function getStrength(password) {
  if (password.length < 8) return { level: 'Weak', score: 1, color: '#ef4444', bg: 'bg-red-500' };
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const count = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  if (count <= 2) return { level: 'Weak', score: 1, color: '#ef4444', bg: 'bg-red-500' };
  if (count === 3) return { level: 'Medium', score: 2, color: '#f59e0b', bg: 'bg-amber-400' };
  return { level: 'Strong', score: 3, color: '#10b981', bg: 'bg-emerald-500' };
}

function PasswordStrength({ password }) {
  const { level, score, color, bg } = getStrength(password);
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? bg : 'bg-slate-200'}`}
          />
        ))}
      </div>
      <p className="text-xs font-medium" style={{ color }}>
        {level} password
      </p>
    </div>
  );
}


