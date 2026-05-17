import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { Search, Tent, Calendar, MapPin, AlertCircle, Phone, Mail, Navigation, Trash2, Plus, Clock } from 'lucide-react';
import stateData from '../data/states.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const statusColors = {
  upcoming:  'bg-emerald-500',
  active:    'bg-blue-500',
  completed: 'bg-gray-400',
  cancelled: 'bg-red-500',
};

const SkeletonCamp = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
    <div className="skeleton h-5 w-3/4 rounded mb-3"></div>
    <div className="space-y-2 mb-4">
      <div className="skeleton h-4 w-full rounded"></div>
      <div className="skeleton h-4 w-2/3 rounded"></div>
    </div>
    <div className="flex gap-2 pt-4 border-t border-gray-100">
      <div className="skeleton h-8 w-24 rounded-lg"></div>
      <div className="skeleton h-8 w-24 rounded-lg"></div>
    </div>
  </div>
);

const Camps = () => {
  const [selectedState, setSelectedState] = useState('Madhya Pradesh');
  const [selectedDistrict, setSelectedDistrict] = useState('Bhopal');
  const [selectedDate, setSelectedDate] = useState('');
  const [filteredCamps, setFilteredCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const currentUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  }, []);

  const availableDistricts = useMemo(() =>
    stateData.states.find((s) => s.state === selectedState)?.districts || [],
  [selectedState]);

  const fetchCamps = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ state: selectedState, district: selectedDistrict, ...(selectedDate ? { date: selectedDate } : {}) });
      const res = await fetch(`${API}/api/camps?${params}`);
      const data = await res.json();
      setFilteredCamps(data.camps || []);
    } catch {
      setError('Unable to load camp listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCamp = async (campId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/api/camps/${campId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setFilteredCamps((prev) => prev.filter((c) => c._id !== campId));
        setDeleteConfirm(null);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete camp');
      }
    } catch { alert('An error occurred.'); }
  };

  const handleStateChange = (e) => {
    const newState = e.target.value;
    setSelectedState(newState);
    setSelectedDistrict(stateData.states.find((s) => s.state === newState)?.districts[0] || '');
  };

  useEffect(() => { fetchCamps(); }, [selectedState, selectedDistrict, selectedDate]);

  return (
    <MainLayout>
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-950 via-[#8b0000] to-red-900 text-white pt-16 pb-36 px-4 overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="container mx-auto max-w-5xl relative z-10 text-center animate-fade-in-up">
          <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-xs font-bold px-4 py-2 rounded-full mb-6">
            <Tent size={14} /> Donation Events Across India
          </span>
          <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight leading-tight">Blood Donation Camps</h1>
          <p className="text-red-100 text-lg max-w-xl mx-auto font-medium">Find and join upcoming donation camps near you. Every camp saves dozens of lives.</p>
          <Link to="/organize-camp" className="inline-flex items-center gap-2 mt-8 bg-white text-[#8b0000] font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition-all shadow-lg shadow-black/20 hover:-translate-y-0.5">
            <Plus size={18} /> Organize a New Camp
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl -mt-20 relative z-20 pb-20">
        {/* Filter Panel */}
        <div className="bg-white/98 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-gray-100 mb-10">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">State</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                <select value={selectedState} onChange={handleStateChange} className="input-field pl-14 appearance-none">
                  {stateData.states.map((s, i) => <option key={i} value={s.state}>{s.state}</option>)}
                </select>
              </div>
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">District</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="input-field pl-14 appearance-none">
                  {availableDistricts.map((d, i) => <option key={i} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Date Filter</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="input-field pl-10" />
              </div>
            </div>
            <button onClick={fetchCamps} className="btn-brand px-6 py-3 shrink-0 text-sm">
              <Search size={16} /> Refresh
            </button>
          </div>
        </div>

        {/* Camp Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => <SkeletonCamp key={i} />)}
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-red-50 border border-red-200 p-12 text-center">
            <AlertCircle className="mx-auto text-red-400 mb-4" size={44} />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Unable to load camps</h3>
            <p className="text-red-600 font-medium">{error}</p>
            <button onClick={fetchCamps} className="mt-4 btn-brand text-sm px-6 py-2.5">Try Again</button>
          </div>
        ) : filteredCamps.length > 0 ? (
          <>
            <p className="text-sm font-semibold text-gray-500 mb-4">{filteredCamps.length} camp{filteredCamps.length !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCamps.map((camp) => (
                <div key={camp._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group">
                  {/* Status ribbon */}
                  <div className={`h-1.5 w-full ${statusColors[camp.status] || 'bg-emerald-500'}`}></div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 pr-4">
                        <h3 className="text-lg font-black text-gray-900 group-hover:text-[#8b0000] transition-colors mb-1 leading-tight">{camp.title}</h3>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${statusColors[camp.status] || 'bg-emerald-500'} text-white`}>
                          {camp.status || 'Upcoming'}
                        </span>
                      </div>
                      {currentUser && camp.createdBy === currentUser._id && (
                        deleteConfirm === camp._id ? (
                          <div className="flex gap-1.5">
                            <button onClick={() => handleDeleteCamp(camp._id)} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-700 transition-colors">Confirm</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(camp._id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Delete camp">
                            <Trash2 size={16} />
                          </button>
                        )
                      )}
                    </div>

                    <div className="space-y-2.5 text-sm font-medium text-gray-600 mb-5">
                      <div className="flex items-start gap-2.5"><MapPin size={16} className="text-red-400 shrink-0 mt-0.5" /><span>{camp.venue}, {camp.district}, {camp.state}</span></div>
                      <div className="flex items-center gap-2.5"><Calendar size={16} className="text-red-400 shrink-0" /><span>{new Date(camp.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
                      {camp.time && <div className="flex items-center gap-2.5"><Clock size={16} className="text-red-400 shrink-0" /><span>{camp.time}</span></div>}
                    </div>

                    {camp.description && (
                      <p className="text-sm text-gray-500 bg-gray-50 rounded-xl px-4 py-3 mb-5 leading-relaxed border border-gray-100">{camp.description}</p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                      {camp.contactPhone && (
                        <a href={`tel:${camp.contactPhone}`} className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-2 rounded-lg transition-colors border border-emerald-200">
                          <Phone size={13} /> {camp.contactPhone}
                        </a>
                      )}
                      {camp.contactEmail && (
                        <a href={`mailto:${camp.contactEmail}`} className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors border border-blue-200">
                          <Mail size={13} /> Email
                        </a>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${camp.venue}, ${camp.district}, ${camp.state}, India`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold bg-gray-50 text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors border border-gray-200"
                      >
                        <Navigation size={13} className="text-[#8b0000]" /> Get Directions
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-3xl bg-white border border-gray-200 shadow-sm p-14 text-center">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Tent className="text-emerald-400" size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No camps found for this location</h3>
            <p className="text-gray-500 max-w-md mx-auto font-medium mb-6">Select a different state, district, or clear the date filter. You can also organize a new camp yourself!</p>
            <Link to="/organize-camp" className="btn-brand text-sm px-6 py-3">
              <Plus size={16} /> Organize a Camp
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Camps;
