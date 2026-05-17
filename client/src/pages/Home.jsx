import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, MapPin, Tent, UserPlus, Heart, Droplet, Activity, ShieldCheck, ArrowRight, ChevronRight, Clock, Star } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import stateData from '../data/states.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Animated counter hook
function useCountUp(target, duration = 1500) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started || typeof target !== 'number') return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return [count, ref];
}

const StatCard = ({ label, value, icon: Icon }) => {
  const numVal = parseInt(String(value).replace(/\D/g, ''), 10) || 0;
  const [count, ref] = useCountUp(numVal);
  return (
    <div ref={ref} className="flex flex-col border-l-2 border-red-900/50 pl-6 animate-count-up">
      <div className="flex items-center gap-2 mb-3 text-red-400">
        <Icon size={18} strokeWidth={2.5} />
        <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-5xl md:text-6xl font-black text-white tracking-tighter">
        {typeof value === 'string' && isNaN(parseInt(value)) ? value : count}
      </span>
    </div>
  );
};

const Home = () => {
  const [stats, setStats] = useState({ donors: 0, centers: 0, requests: 0, camps: 0 });
  const [selectedState, setSelectedState] = useState('All India');
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setStatsLoading(true);
      try {
        const query = selectedState !== 'All India' ? `?state=${selectedState}` : '';
        const res = await axios.get(`${API}/api/stats${query}`);
        if (res.data) setStats(res.data);
      } catch (err) {
        console.error('Failed to load statistics', err);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, [selectedState]);

  const quickCards = [
    { title: 'Find Blood', desc: 'Search real-time inventory', icon: Droplet, to: '/availability', gradient: 'from-red-500 to-rose-600', bg: 'bg-red-50', text: 'text-red-600', border: 'hover:border-red-200' },
    { title: 'Blood Centers', desc: 'Locate nearby banks', icon: MapPin, to: '/blood-centers', gradient: 'from-blue-500 to-blue-600', bg: 'bg-blue-50', text: 'text-blue-600', border: 'hover:border-blue-200' },
    { title: 'Donation Camps', desc: 'Join an upcoming event', icon: Tent, to: '/camps', gradient: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'hover:border-emerald-200' },
    { title: 'Donor Portal', desc: 'Login to your dashboard', icon: UserPlus, to: '/login', gradient: 'from-purple-500 to-purple-600', bg: 'bg-purple-50', text: 'text-purple-600', border: 'hover:border-purple-200' },
  ];

  const steps = [
    { step: '01', title: 'Health Screen', icon: ShieldCheck, desc: 'A quick 2-minute check ensures you\'re fit to donate safely. No worries — most healthy adults qualify.' },
    { step: '02', title: 'Donate', icon: Heart, desc: 'The actual donation is safe, hygienic, and takes only 10–15 minutes. You\'re a hero instantly.' },
    { step: '03', title: 'Recover & Repeat', icon: Activity, desc: 'Enjoy refreshments, then go home. Whole blood donors wait 56 days before the next donation.' },
  ];

  const testimonials = [
    { name: 'Priya Sharma', role: 'Blood Donor, Bhopal', text: 'BloodBridge made it so easy to find where my blood type was needed. Within 24 hours I had donated and the family was grateful.', rating: 5 },
    { name: 'Dr. Rohit Verma', role: 'Hematologist, AIIMS', text: 'This platform has genuinely reduced our emergency response time. The real-time inventory system is exactly what hospitals needed.', rating: 5 },
    { name: 'Anjali Singh', role: 'Patient Caretaker, Indore', text: 'When my father needed O- blood urgently, BloodBridge connected us with a donor in under 2 hours. Truly life-saving.', rating: 5 },
  ];

  return (
    <MainLayout>
      <div className="w-full bg-gray-50">

        {/* ─── Hero ──────────────────────────────────────────────────────────── */}
        <section className="relative bg-gradient-to-br from-red-950 via-[#8b0000] to-red-900 text-white pt-20 pb-40 px-4 overflow-hidden">
          {/* Abstract blobs */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-red-500/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 -left-20 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[80px]"></div>
          </div>
          {/* Dot grid */}
          <div className="absolute inset-0 opacity-10 [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:24px_24px]"></div>

          <div className="container mx-auto relative z-10 max-w-5xl text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-full mb-8 animate-fade-in-up shadow-lg">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Live blood requests active across India
            </div>

            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-[1.1] md:leading-[1.05] tracking-tight animate-fade-in-up delay-100">
              Be the lifeline<br />
              <span className="text-red-300">someone needs</span> today.
            </h1>

            <p className="text-red-100 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium animate-fade-in-up delay-200">
              BloodBridge unites donors, blood banks, and patients in one intelligent network — finding the right blood at the right time, every time.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
              <Link to="/availability" className="group flex items-center gap-2.5 bg-white text-[#8b0000] font-black px-8 py-4 rounded-2xl shadow-2xl shadow-black/30 hover:bg-gray-50 transition-all hover:-translate-y-1 w-full sm:w-auto justify-center text-base">
                <Search size={20} strokeWidth={2.5} />
                Search Blood Now
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/register" className="group flex items-center gap-2.5 glass text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/20 transition-all hover:-translate-y-1 w-full sm:w-auto justify-center text-base border border-white/30">
                <Heart size={20} strokeWidth={2.5} fill="currentColor" className="animate-heartbeat" />
                Register as Donor
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-xs text-red-200 font-semibold animate-fade-in-up delay-400">
              {['✓ 100% Free to Use', '✓ Verified Blood Banks', '✓ Real-time Updates', '✓ Privacy Protected'].map((b) => (
                <span key={b}>{b}</span>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Quick Access Cards ─────────────────────────────────────────── */}
        <section className="container mx-auto px-4 -mt-20 relative z-20 max-w-6xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {quickCards.map((item, idx) => (
              <Link
                to={item.to}
                key={idx}
                className={`bg-white/98 backdrop-blur-sm rounded-2xl p-6 flex flex-col items-start gap-4 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border border-gray-100/80 ${item.border} group cursor-pointer relative overflow-hidden shadow-lg`}
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                <div className={`${item.bg} ${item.text} p-3.5 rounded-xl group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 shadow-sm`}>
                  <item.icon size={26} strokeWidth={2} />
                </div>
                <div>
                  <h3 className="font-black text-gray-900 text-lg mb-0.5 tracking-tight">{item.title}</h3>
                  <p className="text-gray-500 text-sm font-medium">{item.desc}</p>
                </div>
                <ArrowRight size={16} className={`${item.text} ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300`} />
              </Link>
            ))}
          </div>
        </section>

        {/* ─── How It Works ────────────────────────────────────────────────── */}
        <section className="py-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] opacity-40"></div>
          <div className="container mx-auto px-4 text-center max-w-6xl relative z-10">
            <span className="inline-block bg-red-100 text-red-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Simple Process</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">Saving a life in 3 steps</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto mb-20 font-medium">Anyone can be a hero. Here's how the donation process works.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-red-200 to-transparent"></div>

              {steps.map((s, i) => (
                <div key={i} className="flex flex-col items-center group animate-fade-in-up" style={{ animationDelay: `${i * 150}ms` }}>
                  <div className="relative mb-8">
                    <div className="w-24 h-24 bg-white rounded-3xl shadow-xl border border-gray-100 flex items-center justify-center group-hover:-translate-y-3 transition-all duration-400 relative z-10">
                      <s.icon className="text-gray-300 group-hover:text-[#8b0000] transition-colors duration-300" size={40} strokeWidth={1.5} />
                    </div>
                  </div>
                  <h3 className="font-black text-xl text-gray-900 mb-3 tracking-tight">{s.title}</h3>
                  <p className="text-gray-500 leading-relaxed px-4 font-medium text-sm">{s.desc}</p>
                </div>
              ))}
            </div>

            <Link to="/register" className="inline-flex items-center gap-2 btn-brand mt-16 text-base px-8 py-4">
              <Heart size={18} fill="currentColor" /> Start Donating Today <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        {/* ─── Stats Banner ────────────────────────────────────────────────── */}
        <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-600/8 rounded-full blur-[100px] -translate-y-1/3 translate-x-1/3 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-red-800/10 rounded-full blur-[80px] pointer-events-none"></div>

          <div className="container mx-auto px-4 relative z-10 max-w-6xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
              <div>
                <span className="text-red-500 text-xs font-bold uppercase tracking-widest">Live Statistics</span>
                <h2 className="text-4xl md:text-5xl font-black mt-2 mb-3 tracking-tight">Our Growing Impact</h2>
                <p className="text-gray-400 text-lg font-medium">Real numbers. Real lives saved.</p>
              </div>
              <div className="glass-dark p-1.5 rounded-2xl w-full max-w-xs">
                <label className="block text-[10px] font-bold text-gray-500 mb-1 px-3 pt-1 uppercase tracking-widest">Filter by State</label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full bg-transparent border-none text-white py-2 px-3 focus:ring-0 outline-none font-semibold appearance-none cursor-pointer text-sm"
                >
                  <option value="All India" className="text-gray-900">All India</option>
                  {stateData.states.map((s, i) => (
                    <option key={i} value={s.state} className="text-gray-900">{s.state}</option>
                  ))}
                </select>
              </div>
            </div>

            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="border-l-2 border-gray-800 pl-6 space-y-3">
                    <div className="skeleton h-4 w-24 rounded"></div>
                    <div className="skeleton h-12 w-16 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                <StatCard label="Registered Donors" value={stats.donors} icon={UserPlus} />
                <StatCard label="Active Centers" value={stats.centers} icon={MapPin} />
                <StatCard label="Open Requests" value={stats.requests} icon={Activity} />
                <StatCard label="Camps Hosted" value={stats.camps} icon={Tent} />
              </div>
            )}
          </div>
        </section>

        {/* ─── Testimonials ────────────────────────────────────────────────── */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-16">
              <span className="inline-block bg-yellow-50 text-yellow-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Testimonials</span>
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-4">Lives Changed</h2>
              <p className="text-gray-500 text-lg font-medium">Real stories from our community members.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <div key={i} className="card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 120}ms` }}>
                  <div className="flex mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} size={14} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-5 font-medium italic">"{t.text}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center text-[#8b0000] font-black text-sm">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                      <p className="text-gray-500 text-xs font-medium">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Urgency CTA ─────────────────────────────────────────────────── */}
        <section className="py-20 bg-gradient-to-br from-[#8b0000] to-red-950 text-white relative overflow-hidden">
          <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="container mx-auto px-4 max-w-4xl text-center relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-sm font-bold px-4 py-2 rounded-full mb-6">
              <Clock size={14} className="text-red-300" /> Blood has a shelf life — donate regularly
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
              Someone needs your blood<br />right now.
            </h2>
            <p className="text-red-200 text-lg font-medium mb-10 max-w-2xl mx-auto">
              Every 2 seconds, someone in India needs blood. Join thousands of heroes keeping hospitals stocked and patients alive.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="flex items-center justify-center gap-2 bg-white text-[#8b0000] font-black px-8 py-4 rounded-2xl hover:bg-gray-100 transition-all shadow-2xl shadow-black/30 hover:-translate-y-1 text-base">
                <Heart size={20} fill="currentColor" /> Become a Donor — It's Free
              </Link>
              <Link to="/availability" className="flex items-center justify-center gap-2 border-2 border-white/30 text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all text-base">
                <Search size={20} /> Search for Blood
              </Link>
            </div>
          </div>
        </section>

      </div>
    </MainLayout>
  );
};

export default Home;
