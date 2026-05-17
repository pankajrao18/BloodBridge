import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Heart, User, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Droplet, Activity } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const validate = (email, password) => {
  if (!email.trim()) return 'Email address is required';
  if (!email.includes('@')) return 'Please enter a valid email address';
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
};

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = useCallback((field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate(formData.email, formData.password);
    if (err) { setError(err); return; }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/api/auth/login`, {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      }, { timeout: 10000 });

      if (res.data?.token && res.data?.user) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        window.dispatchEvent(new Event('storage'));
        const roleMap = { donor: '/donor/dashboard', patient: '/patient/dashboard', caretaker: '/caretaker/dashboard', bloodbank: '/bloodbank/dashboard' };
        setTimeout(() => navigate(roleMap[res.data.user.role] || '/', { replace: true }), 200);
      }
    } catch (err) {
      if (err.code === 'ECONNABORTED') setError('Request timed out. Please check your connection.');
      else if (err.response?.status === 429) setError('Too many attempts. Please wait 15 minutes before trying again.');
      else if (err.response?.status === 401) setError('Incorrect email or password. Please try again.');
      else setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roleCards = [
    { icon: Droplet, label: 'Donor', desc: 'Donate blood', color: 'text-red-600 bg-red-50' },
    { icon: Heart, label: 'Patient', desc: 'Request blood', color: 'text-pink-600 bg-pink-50' },
    { icon: Activity, label: 'Blood Bank', desc: 'Manage center', color: 'text-blue-600 bg-blue-50' },
    { icon: User, label: 'Caretaker', desc: 'Help patient', color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-gray-50 relative overflow-hidden py-12 px-4">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-100/40 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-50/60 rounded-full blur-[80px] -z-10 -translate-x-1/4 translate-y-1/4 pointer-events-none"></div>

        <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/60 overflow-hidden flex max-w-4xl w-full border border-gray-100 animate-fade-in-up">
          
          {/* Left Panel */}
          <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-[#8b0000] to-[#450000] p-10 flex-col justify-between text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full"></div>
            <div className="absolute -left-8 -bottom-8 w-64 h-64 bg-black/10 rounded-full"></div>
            
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-8 border border-white/20">
                <Heart size={28} className="text-white animate-heartbeat" fill="currentColor" />
              </div>
              <h2 className="text-2xl font-black mb-3 leading-tight">Welcome back to BloodBridge</h2>
              <p className="text-red-200 text-sm leading-relaxed font-medium">
                Whether you're here to donate, manage a center, or fulfill an urgent request — your presence saves lives.
              </p>
            </div>

            <div className="relative z-10">
              <p className="text-[10px] font-bold text-red-300 uppercase tracking-widest mb-3">One portal for all roles</p>
              <div className="grid grid-cols-2 gap-2">
                {roleCards.map((r, i) => (
                  <div key={i} className="bg-white/8 border border-white/10 rounded-xl p-3 flex items-center gap-2">
                    <div className="w-7 h-7 bg-white/15 rounded-lg flex items-center justify-center shrink-0">
                      <r.icon size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-tight">{r.label}</p>
                      <p className="text-[10px] text-red-300">{r.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-4 bg-white/10 px-3 py-2 rounded-full w-max">
                <ShieldCheck size={14} className="text-green-400" />
                <span className="text-xs font-bold text-green-300">256-bit encrypted · Secure portal</span>
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="w-full md:w-7/12 p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-gray-900 mb-1.5 tracking-tight">Sign In</h1>
              <p className="text-gray-500 font-medium">Enter your credentials to access your dashboard.</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 px-4 py-3.5 rounded-2xl mb-6 text-sm font-semibold border border-red-200 flex items-center gap-2 animate-slide-right" role="alert">
                <Activity size={16} className="shrink-0" /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="email">Email address</label>
                <div className="relative">
                  <User size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="input-field pl-11"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange('email')}
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="password">Password</label>
                <div className="relative">
                  <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="input-field pl-11 pr-12"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange('password')}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" id="remember" className="w-4 h-4 accent-red-700 rounded cursor-pointer" />
                  <span className="text-gray-600 font-medium">Remember me</span>
                </label>
                <a href="mailto:support@bloodbridge.in?subject=Password Reset" className="font-bold text-[#8b0000] hover:text-red-700 transition-colors">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                id="login-submit-btn"
                disabled={loading || !formData.email || !formData.password}
                className="w-full btn-brand py-4 text-base mt-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {loading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Signing in…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center">
                    Sign In <ArrowRight size={18} />
                  </span>
                )}
              </button>
            </form>

            <p className="text-center text-gray-500 font-medium text-sm mt-8">
              New to BloodBridge?{' '}
              <Link to="/register" className="font-black text-[#8b0000] hover:text-red-700 hover:underline">
                Create a free account →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Login;
