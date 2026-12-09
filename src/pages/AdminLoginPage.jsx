import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function AdminLoginPage() {
  const { login, admin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (admin) {
    navigate('/admin', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#FAF9F6]">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#0F3D2E]/15 p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo />
          <div>
            <h1 className="font-display text-3xl font-bold text-[#0F3D2E]">Admin Portal</h1>
            <p className="text-xs text-[#1C2420]/65 mt-1">
              Sign in to manage products, prices, stock, orders, and store settings.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-4 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-emerald w-full py-3 rounded-xl text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-[#E5C77B]" />}
            <span>{loading ? 'Signing in...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#0F3D2E]/10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E]/75 hover:text-[#0F3D2E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Kubreshwar Dairy Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
