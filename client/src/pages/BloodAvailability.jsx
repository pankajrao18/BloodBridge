import { useState, useMemo } from 'react';
import MainLayout from '../components/layout/MainLayout';
import { Search, MapPin, AlertCircle, Droplet, Filter, X } from 'lucide-react';
import stateData from '../data/states.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const COMPONENTS = ['Whole Blood', 'Plasma', 'Platelets', 'RBC'];

const unitColor = (units) => {
  if (units >= 15) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (units >= 5)  return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-red-600 bg-red-50 border-red-200';
};

const SkeletonCard = () => (
  <div className="bg-white rounded-3xl border border-gray-100 p-6 animate-pulse">
    <div className="flex justify-between mb-4">
      <div>
        <div className="skeleton h-6 w-48 rounded mb-2"></div>
        <div className="skeleton h-4 w-32 rounded"></div>
      </div>
      <div className="skeleton h-8 w-24 rounded-full"></div>
    </div>
    <div className="grid grid-cols-4 gap-3 mt-6">
      {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl"></div>)}
    </div>
  </div>
);

const BloodAvailability = () => {
  const [selectedState, setSelectedState] = useState('Madhya Pradesh');
  const [selectedDistrict, setSelectedDistrict] = useState('Bhopal');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [selectedComponent, setSelectedComponent] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableDistricts = useMemo(() =>
    stateData.states.find((s) => s.state === selectedState)?.districts || [],
  [selectedState]);

  const handleStateChange = (e) => {
    const newState = e.target.value;
    setSelectedState(newState);
    setSelectedDistrict(stateData.states.find((s) => s.state === newState)?.districts[0] || '');
  };

  const handleSearch = async (overrides = {}) => {
    const bg  = 'bloodGroup' in overrides ? overrides.bloodGroup : selectedBloodGroup;
    const cmp = 'component'  in overrides ? overrides.component  : selectedComponent;
    setLoading(true);
    setHasSearched(true);
    setError('');
    try {
      const query = new URLSearchParams({ state: selectedState, district: selectedDistrict, bloodGroup: bg, component: cmp });
      const response = await fetch(`${API}/api/availability?${query}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch availability');
      setResults(data.centers || []);
    } catch (err) {
      setError(err.message || 'Unable to load results');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSelectedBloodGroup('');
    setSelectedComponent('');
  };

  return (
    <MainLayout>
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-950 via-[#8b0000] to-red-900 text-white pt-16 pb-36 px-4 overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-red-400/15 rounded-full blur-[80px]"></div>
        <div className="container mx-auto max-w-4xl relative z-10 text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-xs font-bold px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Real-time inventory from verified blood banks
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight leading-tight">Blood Stock Availability</h1>
          <p className="text-red-100 text-lg max-w-xl mx-auto font-medium">Find real-time blood components across registered centers in your region instantly.</p>
        </div>
      </div>

      {/* Search Panel */}
      <div className="container mx-auto px-4 max-w-5xl -mt-20 relative z-20 mb-10">
        <div className="bg-white/98 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <Filter size={18} className="text-[#8b0000]" />
            <h2 className="font-bold text-gray-800">Search Filters</h2>
            {(selectedBloodGroup || selectedComponent) && (
              <button onClick={clearFilters} className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 font-medium transition-colors">
                <X size={13} /> Clear filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">State</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                <select value={selectedState} onChange={handleStateChange} className="input-field pl-14 appearance-none">
                  {stateData.states.map((s, i) => <option key={i} value={s.state}>{s.state}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">District</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
                <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="input-field pl-14 appearance-none">
                  {availableDistricts.map((d, i) => <option key={i} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Blood Group</label>
              <select value={selectedBloodGroup} onChange={(e) => setSelectedBloodGroup(e.target.value)} className="input-field appearance-none font-bold text-[#8b0000]">
                <option value="">All Types</option>
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Component</label>
              <select value={selectedComponent} onChange={(e) => setSelectedComponent(e.target.value)} className="input-field appearance-none">
                <option value="">All Components</option>
                {COMPONENTS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="btn-brand px-8 py-3.5 text-sm disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Searching…</span>
              ) : (
                <span className="flex items-center gap-2"><Search size={17} /> Search Availability</span>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="mt-10 mb-20">
          {loading ? (
            <div className="space-y-5">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : error ? (
            <div className="rounded-3xl bg-red-50 border border-red-200 p-10 text-center">
              <AlertCircle className="mx-auto text-red-400 mb-4" size={44} />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h3>
              <p className="text-red-600 font-medium">{error}</p>
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="rounded-3xl bg-white border border-gray-200 shadow-sm p-14 text-center animate-fade-in">
              <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Droplet className="text-amber-400" size={36} strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No matching blood stock found</h3>
              <p className="text-gray-500 max-w-md mx-auto font-medium mb-6">
                The search completed successfully, but no centers in <strong>{selectedDistrict}, {selectedState}</strong> have the requested inventory right now.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                <button
                  onClick={() => { setSelectedBloodGroup(''); setSelectedComponent(''); handleSearch({ bloodGroup: '', component: '' }); }}
                  className="btn-brand text-sm px-6 py-2.5"
                >
                  <Search size={15} /> Show All Stock
                </button>
                <p className="text-xs text-gray-400 font-medium">Clear blood group & component filters to see all available inventory.</p>
              </div>
            </div>
          ) : hasSearched && results.length > 0 ? (
            <div className="space-y-5 animate-fade-in">
              <p className="text-sm font-semibold text-gray-500">{results.length} center{results.length !== 1 ? 's' : ''} found</p>
              {results.map((center) => (
                <div key={center.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 p-6 md:p-8 group">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl font-black text-gray-900 group-hover:text-[#8b0000] transition-colors mb-1">{center.name}</h2>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 font-medium">
                        <MapPin size={14} className="text-red-400" />
                        <span>{center.address}</span>
                        <span className="text-gray-300">·</span>
                        <span className="font-semibold text-gray-700">{center.district}, {center.state}</span>
                      </div>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1.5 bg-red-50 text-[#8b0000] border border-red-100 text-sm font-bold px-4 py-1.5 rounded-full">
                      <Droplet size={14} fill="currentColor" /> {center.inventory.length} Types
                    </span>
                  </div>
                  <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {center.inventory.map((item) => (
                      <div key={`${center.id}-${item.bloodGroup}-${item.component}`} className={`rounded-2xl border p-4 transition-all hover:shadow-md ${unitColor(item.units)}`}>
                        <span className="text-[9px] font-bold uppercase tracking-widest opacity-60 block mb-2">{item.component}</span>
                        <div className="flex items-end justify-between">
                          <span className="text-2xl font-black tracking-tighter">{item.bloodGroup}</span>
                          <span className="text-base font-bold">{item.units}<span className="text-xs ml-0.5 opacity-60">U</span></span>
                        </div>
                        <div className="mt-2 h-1 rounded-full bg-current opacity-20">
                          <div className="h-full rounded-full bg-current opacity-80" style={{ width: `${Math.min(100, (item.units / 20) * 100)}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/60 border border-dashed border-gray-300 p-16 text-center backdrop-blur-sm animate-fade-in">
              <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
                <Search className="text-red-300" size={40} strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Find life-saving blood instantly</h3>
              <p className="text-gray-500 max-w-lg mx-auto font-medium">Select your state and district above to search real-time inventory across connected blood banks and hospitals.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default BloodAvailability;
