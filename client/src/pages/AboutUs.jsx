import MainLayout from '../components/layout/MainLayout';
import { Link } from 'react-router-dom';
import { Heart, Target, Users, Zap, ShieldCheck, Globe, Award, ArrowRight, CheckCircle } from 'lucide-react';

const stats = [
  { label: 'States Covered', value: '28+', icon: Globe },
  { label: 'Blood Types Tracked', value: '8', icon: Heart },
  { label: 'Avg. Response Time', value: '<2hr', icon: Zap },
  { label: 'Verified Centers', value: '500+', icon: Award },
];

const objectives = [
  'Ensure safe and adequate blood supplies across all regions of India.',
  'Reduce turnaround time for locating rare blood groups in emergencies.',
  'Establish a centralized registry of voluntary donors and care centers.',
  'Introduce structural transparency for tracking and inventory management.',
  'Enable real-time AI-powered donor-to-patient matching.',
  'Empower communities to organize and participate in donation camps.',
];

const team = [
  { name: 'Development Team', role: 'Full-Stack Engineering', icon: '💻', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'Medical Advisors', role: 'Hematology & Blood Banking', icon: '🩺', color: 'bg-red-50 text-red-700 border-red-200' },
  { name: 'Data & AI Team', role: 'Intelligent Matching Engine', icon: '🤖', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { name: 'Community Partners', role: 'NGOs & Health Organizations', icon: '🌐', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
];

const AboutUs = () => {
  return (
    <MainLayout>
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-950 via-[#8b0000] to-red-900 text-white pt-20 pb-40 px-4 overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-red-400/10 rounded-full blur-[80px]"></div>
        <div className="container mx-auto max-w-4xl text-center relative z-10 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 border border-white/20 rounded-2xl mb-6 shadow-xl">
            <Heart size={32} className="text-white animate-heartbeat" fill="currentColor" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-5 tracking-tight leading-tight">About BloodBridge</h1>
          <p className="text-red-100 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            A mission-driven platform bridging the gap between blood donors, medical centers, and patients — making life-saving blood accessible to every Indian.
          </p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="container mx-auto px-4 max-w-5xl -mt-20 relative z-20 mb-20">
        <div className="bg-white/98 backdrop-blur-sm rounded-3xl shadow-2xl border border-gray-100 grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100 overflow-hidden">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-8 hover:bg-red-50/50 transition-colors group">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-red-100 transition-colors">
                <s.icon size={20} className="text-[#8b0000]" />
              </div>
              <span className="text-3xl font-black text-gray-900 tracking-tighter">{s.value}</span>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <section className="container mx-auto px-4 max-w-5xl mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in-up">
            <span className="inline-block bg-red-100 text-red-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Our Mission</span>
            <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-5 leading-tight">
              Connecting every drop to a life that needs it
            </h2>
            <p className="text-gray-600 leading-relaxed font-medium mb-5">
              The BloodBridge initiative is a comprehensive IT solution to standardize and streamline the standard operating procedures, guidelines, and workflows of blood banks across India. Wait time, accessibility, and transparency are core issues during medical emergencies.
            </p>
            <p className="text-gray-600 leading-relaxed font-medium">
              Our vision is to build an interconnected, real-time registry of voluntary donors and authorized blood centers. This cohesive approach significantly mitigates the critical shortage of blood during vital operations and routine treatments.
            </p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-3xl p-8 border border-red-100 animate-fade-in-up delay-200">
            <div className="flex items-center gap-3 mb-6">
              <Target size={20} className="text-[#8b0000]" />
              <h3 className="text-lg font-black text-gray-900">Core Objectives</h3>
            </div>
            <ul className="space-y-3">
              {objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700 font-medium leading-relaxed">
                  <CheckCircle size={16} className="text-[#8b0000] shrink-0 mt-0.5" />
                  {obj}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works / Values */}
      <section className="bg-gray-900 text-white py-20 px-4 mb-20 relative overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          <div className="text-center mb-14">
            <span className="text-red-500 text-xs font-bold uppercase tracking-widest">Our Values</span>
            <h2 className="text-4xl font-black mt-2 tracking-tight">Built on trust, driven by impact</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: 'Verified & Safe', desc: 'Every blood bank and donor on our platform is verified. Data is encrypted end-to-end and never shared with third parties.', color: 'text-green-400' },
              { icon: Zap, title: 'Real-Time Speed', desc: 'Our system provides real-time inventory updates across all connected centers, reducing emergency response time dramatically.', color: 'text-yellow-400' },
              { icon: Users, title: 'Community First', desc: 'BloodBridge is not a business — it is a community initiative. Completely free for donors, patients, and blood banks.', color: 'text-blue-400' },
            ].map((v, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300">
                <v.icon size={28} className={`${v.color} mb-4`} />
                <h3 className="text-lg font-black mb-2">{v.title}</h3>
                <p className="text-gray-400 text-sm font-medium leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="container mx-auto px-4 max-w-5xl mb-20">
        <div className="text-center mb-12">
          <span className="inline-block bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">The Team</span>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Who built BloodBridge</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {team.map((t, i) => (
            <div key={i} className={`card p-6 text-center border hover:-translate-y-1 transition-all duration-300 ${t.color}`}>
              <div className="text-4xl mb-3">{t.icon}</div>
              <h3 className="font-black text-gray-900 text-base mb-1">{t.name}</h3>
              <p className="text-xs font-semibold text-gray-500">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#8b0000] to-red-950 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="container mx-auto max-w-3xl text-center relative z-10">
          <h2 className="text-4xl font-black mb-4 tracking-tight">Join the BloodBridge movement</h2>
          <p className="text-red-200 text-lg font-medium mb-10 max-w-xl mx-auto">Whether you're a donor, patient, caretaker, or blood bank — there's a place for you in our network.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="flex items-center justify-center gap-2 bg-white text-[#8b0000] font-black px-8 py-4 rounded-2xl hover:bg-gray-100 transition-all shadow-xl hover:-translate-y-1 text-base">
              <Heart size={20} fill="currentColor" /> Join for Free <ArrowRight size={18} />
            </Link>
            <Link to="/availability" className="flex items-center justify-center gap-2 border-2 border-white/30 text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all text-base">
              Find Blood Now
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default AboutUs;
