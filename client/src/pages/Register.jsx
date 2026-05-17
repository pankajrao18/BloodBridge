import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { UserPlus, Activity, MapPin, Droplet, ArrowRight, ShieldCheck, Heart, CheckCircle } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import stateData from '../data/states.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const ROLES = [
  { id: 'donor',     label: 'Blood Donor',   desc: 'Donate blood to those in need',   icon: '🩸' },
  { id: 'patient',   label: 'Patient',        desc: 'Request blood for yourself',       icon: '🏥' },
  { id: 'caretaker', label: 'Caretaker',      desc: 'Help a family member or patient',  icon: '👨‍👩‍👧' },
  { id: 'bloodbank', label: 'Blood Center',   desc: 'Manage a blood bank or hospital',  icon: '🏦' },
];

const STEPS = ['Account Details', 'Personal Details'];

function Register() {
  const [step, setStep]         = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '',
    role: 'donor', bloodGroup: '',
    phone: '', state: 'Madhya Pradesh', city: 'Bhopal'
  });

  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleStateChange = (e) => {
    const s = e.target.value;
    const first = stateData.states.find((st) => st.state === s)?.districts[0] || '';
    setFormData({ ...formData, state: s, city: first });
  };

  const availableDistricts = useMemo(() =>
    stateData.states.find((s) => s.state === formData.state)?.districts || [],
  [formData.state]);

  // ─── Step 1 validation ────────────────────────────────────────────────────
  const validateStep1 = () => {
    if (!formData.name.trim())  return 'Full name is required';
    if (!formData.email.trim() || !formData.email.includes('@')) return 'A valid email is required';
    if (formData.password.length < 6) return 'Password must be at least 6 characters';
    if (!formData.phone.trim()) return 'Phone number is required';
    if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\s|-/g, ''))) return 'Enter a valid 10-digit Indian mobile number';
    return null;
  };

  const handleNext = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setStep(2);
  };

  // ─── Final submit ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((formData.role === 'donor' || formData.role === 'patient') && !formData.bloodGroup) {
      setError('Please select your blood group');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/api/auth/register`, formData);
      if (res.data) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Success screen ───────────────────────────────────────────────────────
  if (success) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-20 bg-gray-50">
          <div className="text-center animate-fade-in-up max-w-md">
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-emerald-600" size={52} />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Account Created! 🎉</h2>
            <p className="text-gray-500 font-medium mb-2">Welcome to the BloodBridge community, {formData.name.split(' ')[0]}!</p>
            <p className="text-sm text-gray-400">Redirecting you to sign in…</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen py-10 px-4 flex items-start justify-center bg-gray-50 relative">
        <div className="absolute inset-0 bg-[#8b0000] h-52 -z-10 opacity-95"></div>

        <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/60 p-8 md:p-12 max-w-2xl w-full border border-gray-100 mt-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-red-50 rounded-2xl mb-4 shadow-inner">
              <Heart className="text-[#8b0000] animate-heartbeat" size={28} fill="currentColor" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-1.5">Create Your Account</h1>
            <p className="text-gray-500 font-medium">Join thousands saving lives across India.</p>
          </div>

          {/* 2-Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition-all ${step >= s ? 'bg-[#8b0000] text-white shadow-md shadow-red-900/20' : 'bg-gray-100 text-gray-400'}`}>{s}</div>
                {s < 2 && <div className={`w-16 h-0.5 rounded transition-colors ${step > s ? 'bg-[#8b0000]' : 'bg-gray-200'}`}></div>}
              </div>
            ))}
          </div>
          <div className="text-center text-xs font-bold text-gray-400 uppercase tracking-widest mb-8">
            Step {step} — {STEPS[step - 1]}
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3.5 rounded-2xl mb-6 text-sm font-semibold border border-red-200 flex items-center gap-2 animate-slide-right" role="alert">
              <Activity size={16} className="shrink-0" /> {error}
            </div>
          )}

          {/* ── STEP 1: Account details ──────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Role selector */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">I am a… <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map((r) => (
                    <label key={r.id} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${formData.role === r.id ? 'bg-red-50 border-red-400 shadow-sm' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                      <input type="radio" name="role" value={r.id} className="hidden" checked={formData.role === r.id} onChange={handleChange} />
                      <span className="text-xl shrink-0">{r.icon}</span>
                      <div>
                        <p className={`text-sm font-bold leading-tight ${formData.role === r.id ? 'text-[#8b0000]' : 'text-gray-700'}`}>{r.label}</p>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">{r.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="name">Full Name / Center Name <span className="text-red-500">*</span></label>
                  <input id="name" type="text" name="name" className="input-field" placeholder="e.g. Priya Sharma" value={formData.name} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="phone">Mobile Number <span className="text-red-500">*</span></label>
                  <input id="phone" type="tel" name="phone" className="input-field" placeholder="10-digit mobile number" value={formData.phone} onChange={handleChange} maxLength={10} pattern="[6-9][0-9]{9}" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="reg-email">Email Address <span className="text-red-500">*</span></label>
                <input id="reg-email" type="email" name="email" className="input-field" placeholder="name@example.com" value={formData.email} onChange={handleChange} required />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2" htmlFor="reg-password">Create Password <span className="text-red-500">*</span></label>
                <input id="reg-password" type="password" name="password" className="input-field" placeholder="Min. 6 characters" value={formData.password} onChange={handleChange} required />
              </div>

              <button type="button" onClick={handleNext} className="w-full btn-brand py-4 text-base mt-2">
                Continue <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* ── STEP 2: Personal Details ─────────────────────────────────── */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Location */}
              <div className="bg-blue-50/60 p-5 rounded-2xl border border-blue-100">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin size={16} className="text-blue-600" />
                  <h3 className="text-sm font-bold text-blue-800">Your Location <span className="text-red-500">*</span></h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-blue-700/70 mb-1.5 uppercase tracking-wide">State</label>
                    <select name="state" className="input-field" value={formData.state} onChange={handleStateChange}>
                      {stateData.states.map((s, i) => <option key={i} value={s.state}>{s.state}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-700/70 mb-1.5 uppercase tracking-wide">District / City</label>
                    <select name="city" className="input-field" value={formData.city} onChange={handleChange}>
                      {availableDistricts.map((d, i) => <option key={i} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Blood Group */}
              {(formData.role === 'donor' || formData.role === 'patient') && (
                <div className="bg-red-50/60 p-5 rounded-2xl border border-red-100 animate-fade-in">
                  <div className="flex items-center gap-2 mb-4">
                    <Droplet size={16} className="text-red-600" fill="currentColor" />
                    <h3 className="text-sm font-bold text-red-800">Blood Group <span className="text-red-500">*</span></h3>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {BLOOD_GROUPS.map((bg) => (
                      <label key={bg} className={`flex items-center justify-center py-3 rounded-xl border cursor-pointer transition-all font-black text-sm ${formData.bloodGroup === bg ? 'bg-[#8b0000] text-white border-[#8b0000] shadow-md shadow-red-900/20' : 'border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50'}`}>
                        <input type="radio" name="bloodGroup" value={bg} className="hidden" checked={formData.bloodGroup === bg} onChange={handleChange} />
                        {bg}
                      </label>
                    ))}
                  </div>
                  {!formData.bloodGroup && (
                    <p className="text-xs text-red-500 mt-3 font-medium">⚠ Blood group selection is required.</p>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => { setStep(1); setError(''); }} className="flex-1 py-4 font-bold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-base">
                  ← Back
                </button>
                <button type="submit" disabled={loading} className="btn-brand py-4 text-base flex-[2] disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading
                    ? <span className="flex items-center gap-2 justify-center"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Creating Account…</span>
                    : <span className="flex items-center gap-2 justify-center"><UserPlus size={18} /> Complete Registration</span>
                  }
                </button>
              </div>

              <p className="text-center text-xs text-gray-400 font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-500" /> Your data is securely encrypted and never sold.
              </p>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-500 font-medium text-sm">
              Already have an account?{' '}
              <Link to="/login" className="font-black text-[#8b0000] hover:underline hover:text-red-700">Sign in here →</Link>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Register;
