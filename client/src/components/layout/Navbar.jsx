import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ChevronDown, Heart, LogOut, LayoutDashboard, UserPlus, Menu, X, Droplet, MapPin, Tent, Phone } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navbarHeight, setNavbarHeight] = useState(108);
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }

    const handleStorageChange = () => {
      const updatedUser = localStorage.getItem('user');
      try {
        setUser(updatedUser ? JSON.parse(updatedUser) : null);
      } catch {
        setUser(null);
      }
    };

    const handleScroll = () => setScrolled(window.scrollY > 12);

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Measure the real navbar height so the mobile overlay sits flush below it
  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        setNavbarHeight(headerRef.current.offsetHeight);
      }
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  useEffect(() => { closeMobileMenu(); }, [location.pathname]);

  // Prevent background scroll while the mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    const map = { donor: '/donor/dashboard', bloodbank: '/bloodbank/dashboard', patient: '/patient/dashboard', caretaker: '/caretaker/dashboard' };
    return map[user.role] || '/login';
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header
      ref={headerRef}
      className={`w-full z-50 sticky top-0 transition-all duration-300 ${scrolled ? 'shadow-xl shadow-gray-900/10' : 'shadow-sm'} bg-white/95 backdrop-blur-xl border-b border-gray-100`}
    >
      {/* Emergency ticker */}
      <div className="bg-[#8b0000] text-white text-xs font-bold py-1.5 text-center tracking-wider uppercase flex items-center justify-center gap-2 overflow-hidden">
        <span className="animate-pulse-soft inline-block w-1.5 h-1.5 rounded-full bg-red-300 shrink-0"></span>
        <span>🩸 BloodBridge — Connecting Donors, Centers &amp; Patients Across India</span>
        <span className="animate-pulse-soft inline-block w-1.5 h-1.5 rounded-full bg-red-300 shrink-0"></span>
      </div>

      {/* Main header row */}
      <div className="container mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-[#8b0000] rounded-xl flex items-center justify-center shadow-md shadow-red-500/30 group-hover:shadow-red-500/50 transition-all duration-300 group-hover:scale-105">
            <Heart className="text-white animate-heartbeat" size={20} fill="currentColor" />
          </div>
          <div className="flex flex-col gap-1 leading-tight min-w-[120px]">
            <span className="text-[22px] font-black text-gray-900 tracking-tight group-hover:text-[#8b0000] transition-colors duration-200">BloodBridge</span>
            <span className="text-[9px] font-bold text-red-600 tracking-[0.15em] uppercase leading-tight">Connecting Lives</span>
          </div>
        </Link>

        {/* Desktop search — submits to /availability with query param */}
        <form
          className="relative hidden lg:block flex-1 max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const q = e.target.elements.search.value.trim();
            if (q) navigate(`/availability?q=${encodeURIComponent(q)}`);
          }}
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={15} />
          <input
            name="search"
            type="search"
            placeholder="Search centers, camps, blood group…"
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 focus:bg-white transition-all text-gray-800 placeholder-gray-400"
          />
        </form>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <div className="flex flex-col text-right mr-1">
                  <span className="text-xs font-bold text-gray-900 leading-tight">{user.name?.split(' ')[0] || 'User'}</span>
                <span className="text-[10px] font-semibold text-gray-400 capitalize">{user.role}</span>
              </div>
              <Link to={getDashboardLink()} className="flex items-center gap-2 bg-[#8b0000] text-white text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-[#5a0000] transition-all shadow-md shadow-red-900/20">
                <LayoutDashboard size={15} /> Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                title="Sign Out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login" className="text-gray-600 hover:text-gray-900 text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-gray-100 transition-all">Sign In</Link>
              <Link to="/register" className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-[#8b0000] text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all hover:-translate-y-0.5">
                <UserPlus size={15} /> Join Free
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden p-2.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Desktop Navigation Bar */}
      <nav className="hidden md:block bg-gray-900 text-white" aria-label="Main navigation">
        <div className="container mx-auto px-4 lg:px-6">
          <ul className="flex text-[12px] font-bold tracking-wide uppercase">
            <li>
              <Link
                to="/"
                className={`px-5 py-3.5 hover:bg-white/10 hover:text-red-400 transition-colors inline-block border-b-2 ${isActive('/') ? 'border-red-500 text-red-400' : 'border-transparent'}`}
              >
                Home
              </Link>
            </li>

            {/* Find Blood Dropdown */}
            <li className="group relative">
              <div className={`px-5 py-3.5 hover:bg-white/10 hover:text-red-400 transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 ${isActive('/availability') || isActive('/blood-centers') ? 'border-red-500 text-red-400' : 'border-transparent group-hover:border-red-500'}`}>
                Find Blood <ChevronDown size={13} className="group-hover:rotate-180 transition-transform duration-200" />
              </div>
              <div className="absolute left-0 top-full invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 w-64 bg-white text-gray-800 shadow-2xl border border-gray-100 rounded-b-2xl rounded-tr-2xl z-50 overflow-hidden">
                <Link to="/availability" className="flex items-center gap-3 px-5 py-4 hover:bg-red-50 hover:text-red-700 border-b border-gray-50 font-semibold text-sm transition-colors">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600 shrink-0"><Droplet size={15} /></div>
                  <div><div className="font-bold">Live Availability</div><div className="text-xs text-gray-500 font-normal">Real-time blood stock</div></div>
                </Link>
                <Link to="/blood-centers" className="flex items-center gap-3 px-5 py-4 hover:bg-blue-50 hover:text-blue-700 font-semibold text-sm transition-colors">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 shrink-0"><MapPin size={15} /></div>
                  <div><div className="font-bold">Centers Directory</div><div className="text-xs text-gray-500 font-normal">Find nearby blood banks</div></div>
                </Link>
              </div>
            </li>

            {/* Donate Dropdown */}
            <li className="group relative">
              <div className={`px-5 py-3.5 hover:bg-white/10 hover:text-red-400 transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 ${isActive('/camps') || isActive('/organize-camp') ? 'border-red-500 text-red-400' : 'border-transparent group-hover:border-red-500'}`}>
                Donate <ChevronDown size={13} className="group-hover:rotate-180 transition-transform duration-200" />
              </div>
              <div className="absolute left-0 top-full invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 w-64 bg-white text-gray-800 shadow-2xl border border-gray-100 rounded-b-2xl rounded-tr-2xl z-50 overflow-hidden">
                <Link to="/camps" className="flex items-center gap-3 px-5 py-4 hover:bg-emerald-50 hover:text-emerald-700 border-b border-gray-50 font-semibold text-sm transition-colors">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 shrink-0"><Tent size={15} /></div>
                  <div><div className="font-bold">Upcoming Camps</div><div className="text-xs text-gray-500 font-normal">Donation events near you</div></div>
                </Link>
                <Link to="/organize-camp" className="flex items-center gap-3 px-5 py-4 hover:bg-purple-50 hover:text-purple-700 font-semibold text-sm transition-colors">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 shrink-0"><UserPlus size={15} /></div>
                  <div><div className="font-bold">Organize a Camp</div><div className="text-xs text-gray-500 font-normal">Create a donation event</div></div>
                </Link>
              </div>
            </li>

            <li>
              <Link
                to="/about"
                className={`px-5 py-3.5 hover:bg-white/10 hover:text-red-400 transition-colors inline-block border-b-2 ${isActive('/about') ? 'border-red-500 text-red-400' : 'border-transparent'}`}
              >
                About Us
              </Link>
            </li>

            <li className="ml-auto flex items-center">
              <a href="tel:112" className="flex items-center gap-2 px-5 py-3.5 text-red-400 hover:text-white font-bold text-[11px] transition-colors">
                <Phone size={13} /> Emergency: 112
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 bg-black/20 z-30"
            style={{ top: navbarHeight }}
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <div
            className="md:hidden fixed inset-x-0 bg-white border-b border-gray-100 shadow-2xl z-40 animate-fade-in overflow-y-auto"
            style={{ top: navbarHeight, maxHeight: `calc(100vh - ${navbarHeight}px)` }}
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="px-4 py-4 space-y-1">
              {[
                { to: '/', label: 'Home' },
                { to: '/availability', label: '🩸 Live Blood Availability' },
                { to: '/blood-centers', label: '🏥 Blood Centers' },
                { to: '/camps', label: '⛺ Upcoming Camps' },
                { to: '/organize-camp', label: '📋 Organize a Camp' },
                { to: '/about', label: 'ℹ️ About Us' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`block px-4 py-3 rounded-xl font-semibold transition-colors text-sm ${isActive(item.to) ? 'bg-red-50 text-[#8b0000]' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}
                >
                  {item.label}
                </Link>
              ))}

              <form
                className="relative mt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = e.target.elements.mobileSearch.value.trim();
                  closeMobileMenu();
                  if (q) navigate(`/availability?q=${encodeURIComponent(q)}`);
                }}
              >
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={15} />
                <input
                  name="mobileSearch"
                  type="search"
                  placeholder="Search blood group, center…"
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 focus:bg-white transition-all text-gray-800"
                />
              </form>

              {/* Emergency 112 — prominent call button visible at all times on mobile */}
              <a
                href="tel:112"
                className="flex items-center justify-center gap-2 w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-xl transition-colors shadow-md shadow-red-500/30 mt-2"
              >
                <Phone size={16} /> 🚨 Emergency: Call 112
              </a>

              <div className="pt-3 border-t border-gray-100 flex gap-2">
                {user ? (
                  <>
                    <Link to={getDashboardLink()} className="flex-1 btn-brand text-center text-sm py-2.5">Dashboard</Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2.5 text-gray-500 hover:text-red-600 font-semibold text-sm border border-gray-200 rounded-xl transition-colors"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="flex-1 text-center py-2.5 font-bold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm">Sign In</Link>
                    <Link to="/register" className="flex-1 btn-brand text-center text-sm py-2.5">Join Free</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
};

export default Navbar;
