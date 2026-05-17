import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Droplet, Tent, Shield, ExternalLink } from 'lucide-react';

const Footer = () => {
  const year = new Date().getFullYear();

  const quickLinks = [
    { to: '/availability', label: 'Search Blood Availability', color: 'text-red-400' },
    { to: '/blood-centers', label: 'Blood Center Directory', color: 'text-blue-400' },
    { to: '/camps', label: 'Upcoming Donation Camps', color: 'text-emerald-400' },
    { to: '/organize-camp', label: 'Organize a Camp', color: 'text-purple-400' },
    { to: '/about', label: 'About BloodBridge', color: 'text-yellow-400' },
  ];

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <footer className="bg-gray-950 text-gray-400 w-full mt-auto border-t border-gray-900">
      {/* CTA Banner */}
      <div className="bg-gradient-to-r from-[#5a0000] via-[#8b0000] to-[#5a0000] py-10 px-4">
        <div className="container mx-auto max-w-5xl flex flex-col md:flex-row items-center justify-between gap-6 text-white">
          <div>
            <h3 className="text-2xl font-black tracking-tight mb-1">Ready to save a life today?</h3>
            <p className="text-red-200 font-medium text-sm">One donation can save up to 3 lives. It only takes 15 minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/availability" className="flex items-center gap-2 bg-white text-[#8b0000] font-bold px-5 py-2.5 rounded-xl hover:bg-gray-100 transition-all text-sm shadow-lg shadow-black/20">
              <Droplet size={16} fill="currentColor" /> Find Blood Now
            </Link>
            <Link to="/register" className="flex items-center gap-2 bg-white/10 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-white/20 transition-all text-sm border border-white/20">
              <Heart size={16} /> Become a Donor
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 lg:px-8 pt-14 pb-8 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-[#8b0000] rounded-xl flex items-center justify-center">
                <Heart size={18} className="text-white" fill="currentColor" />
              </div>
              <span className="text-white font-black text-xl tracking-tight">BloodBridge</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-5">
              India's platform connecting blood donors, banks, and patients for faster, life-saving blood access.
            </p>
            <div className="space-y-3 text-sm">
              <a href="tel:+917552550000" className="flex items-center gap-3 hover:text-red-400 transition-colors group">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                  <Phone size={14} />
                </div>
                <span className="font-medium">+91-755-2550000</span>
              </a>
              <a href="mailto:support@bloodbridge.in" className="flex items-center gap-3 hover:text-red-400 transition-colors group">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                  <Mail size={14} />
                </div>
                <span className="font-medium">support@bloodbridge.in</span>
              </a>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-red-500 shrink-0 mt-0.5">
                  <MapPin size={14} />
                </div>
                <span className="font-medium">Bhopal, Madhya Pradesh, India</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-5">Quick Links</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="flex items-center gap-2 text-sm font-medium hover:text-white transition-colors group">
                    <span className={`w-1 h-1 rounded-full ${link.color} group-hover:w-2 transition-all`}></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Blood Groups */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-5">Blood Groups</h4>
            <p className="text-xs text-gray-600 mb-4 font-medium">Availability tracked across India for:</p>
            <div className="grid grid-cols-4 gap-2">
              {bloodGroups.map((bg) => (
                <Link to={`/availability`} key={bg} className="bg-gray-900 hover:bg-[#8b0000] text-gray-400 hover:text-white text-xs font-black px-2 py-2 rounded-lg text-center transition-all duration-200 border border-gray-800 hover:border-red-700">
                  {bg}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-600 bg-gray-900/50 px-3 py-2 rounded-lg border border-gray-800">
              <Tent size={12} className="text-emerald-500 shrink-0" />
              <span>Find donation camps near you</span>
            </div>
          </div>

          {/* Security & Legal */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-widest mb-5">Trust & Safety</h4>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-green-500" />
                <span className="text-white font-bold text-sm">Verified Platform</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">All blood banks and donors are verified. Your data is encrypted and never sold.</p>
            </div>
            <ul className="space-y-2 text-sm">
              {['Terms & Conditions', 'Privacy Policy', 'Accessibility'].map((item) => (
                <li key={item}>
                  <span className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer font-medium">
                    <ExternalLink size={12} className="opacity-50" /> {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800/60 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600 font-medium gap-4">
          <p>© {year} BloodBridge Initiative. All rights reserved. Made with ❤️ in India.</p>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">🩸 Blood saves lives. Donate today.</span>
            <Link to="/owner-login" className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg hover:border-gray-700 hover:text-gray-300 transition-colors">
              Owner Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
