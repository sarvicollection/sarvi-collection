import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(username, password);
      showToast('Welcome back to Sarvi Collection Admin');
      navigate('/admin');
    } catch (err) {
      if (!err.response) {
        setError('Unable to reach server. Please ensure the backend is running.');
      } else {
        setError(err.response?.data?.message || 'Invalid username or password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF7F0] flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md bg-white border border-[#E6D5B8] rounded-2xl p-8 shadow-sm">
        <img
          src="/sarvi-logo.jpg"
          alt="Sarvi Collection Logo"
          className="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37] mx-auto mb-4 shadow-sm"
        />
        <h1 className="text-xl font-bold text-center text-[#4A3525] tracking-wide">
          SARVI COLLECTION
        </h1>
        <p className="mt-1 text-xs text-center text-[#8C7462] uppercase tracking-widest">
          Admin Portal Sign In
        </p>

        {error && (
          <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C3D2E] mb-1.5">
              Username
            </label>
            <input
              required
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C3D2E] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7462] hover:text-[#4A3525]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-[#5C3D2E] text-white text-sm font-semibold rounded-lg hover:bg-[#4A3525] disabled:bg-neutral-400 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A6351] hover:text-[#4A3525]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Guest Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
