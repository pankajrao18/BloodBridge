import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShieldAlert, KeyRound, ArrowLeft, Eye, EyeOff } from 'lucide-react';

// FIX: Added fallback so OwnerLogin works even without .env
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function OwnerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // FIX: Added show/hide password toggle
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Both fields are required.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/auth/login`, { email: email.trim().toLowerCase(), password });

      if (res.data?.token && res.data?.user) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        window.dispatchEvent(new Event('storage'));

        // FIX: Route based on actual role, not just force bloodbank
        const roleMap = {
          bloodbank: '/bloodbank/dashboard',
          donor: '/donor/dashboard',
          patient: '/patient/dashboard',
          caretaker: '/caretaker/dashboard',
        };
        navigate(roleMap[res.data.user.role] || '/bloodbank/dashboard');
      }
    } catch (err) {
      if (err.response?.status === 401) setError('Access denied. Invalid credentials.');
      else if (err.response?.status === 429) setError('Too many attempts. Please wait before trying again.');
      else setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <Link
        to="/"
        className="absolute top-6 left-6 text-gray-500 hover:text-white flex items-center gap-2 transition-colors text-sm font-medium"
      >
        <ArrowLeft size={15} /> Back to Portal
      </Link>

      <div className="w-full max-w-md bg-[#222] rounded-2xl shadow-2xl p-8 border border-gray-800">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-900/30 rounded-2xl mb-4 border border-red-800/30">
            <ShieldAlert size={30} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Owner Gateway</h2>
          <p className="text-xs text-gray-500 mt-1.5 uppercase tracking-widest font-semibold">Restricted Access</p>
        </div>

        {error && (
          <div className="bg-red-900/40 border border-red-700/50 px-4 py-3.5 mb-6 rounded-xl">
            <p className="text-sm text-red-300 font-semibold text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Master Email</label>
            <input
              type="email"
              className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all text-sm"
              placeholder="owner@bloodbridge.gov.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* FIX: Added password visibility toggle */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Master Key</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full bg-[#111] border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all text-sm pr-12"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="w-full bg-red-700 text-white font-bold tracking-wide py-3.5 px-4 rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Authenticating…</>
              : <><KeyRound size={17} /> Authenticate</>
            }
          </button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-6 font-medium">
          This portal is for authorized facility owners only.
        </p>
      </div>
    </div>
  );
}

export default OwnerLogin;
