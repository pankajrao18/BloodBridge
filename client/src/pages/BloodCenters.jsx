import { useState, useMemo, useEffect } from 'react'
import MainLayout from '../components/layout/MainLayout'
import { Search, MapPin, ShieldCheck, Phone, Navigation, Droplet, AlertCircle, Building2 } from 'lucide-react'
import stateData from '../data/states.json'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const COMPONENTS   = ['Whole Blood', 'Plasma', 'Platelets', 'RBC']

const unitColor = (units) => {
  if (units >= 15) return 'from-emerald-50 to-emerald-100/50 border-emerald-200 text-emerald-700'
  if (units >= 5)  return 'from-amber-50 to-amber-100/50 border-amber-200 text-amber-700'
  return 'from-red-50 to-red-100/50 border-red-200 text-red-700'
}

const SkeletonCard = () => (
  <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="space-y-2">
        <div className="skeleton h-6 w-56 rounded"></div>
        <div className="skeleton h-4 w-40 rounded"></div>
      </div>
      <div className="skeleton h-8 w-24 rounded-full"></div>
    </div>
    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mt-6">
      {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl"></div>)}
    </div>
  </div>
)

const BloodCenters = () => {
  const [selectedState, setSelectedState] = useState('Madhya Pradesh')
  const [selectedDistrict, setSelectedDistrict] = useState('Bhopal')
  const [bloodGroup, setBloodGroup] = useState('')
  const [component, setComponent] = useState('')
  const [results, setResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const availableDistricts = useMemo(() =>
    stateData.states.find((s) => s.state === selectedState)?.districts || [],
  [selectedState])

  const handleStateChange = (e) => {
    const newState = e.target.value
    setSelectedState(newState)
    setSelectedDistrict(stateData.states.find((s) => s.state === newState)?.districts[0] || '')
  }

  const handleSearch = async (overrides = {}) => {
    const bg  = 'bloodGroup' in overrides ? overrides.bloodGroup : bloodGroup
    const cmp = 'component'  in overrides ? overrides.component  : component
    setLoading(true)
    setHasSearched(true)
    setError('')
    try {
      const query = new URLSearchParams({ state: selectedState, district: selectedDistrict, bloodGroup: bg, component: cmp })
      const response = await fetch(`${API}/api/availability?${query}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Failed to fetch centers')
      setResults(data.centers || [])
    } catch (err) {
      setError(err.message || 'Unable to load blood centers')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  // Auto-search on mount
  useEffect(() => { handleSearch() }, [])

  return (
    <MainLayout>
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-950 via-[#8b0000] to-red-900 text-white pt-16 pb-36 px-4 overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-red-400/15 rounded-full blur-[80px]"></div>
        <div className="container mx-auto max-w-5xl relative z-10 text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-xs font-bold px-4 py-2 rounded-full mb-6">
            <Building2 size={14} /> Verified Blood Banks & Hospitals
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight leading-tight">Blood Centers Directory</h1>
          <p className="text-red-100 text-lg max-w-xl mx-auto font-medium">
            Discover registered blood banks with real-time stock across your region. Search, compare, and navigate instantly.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl -mt-20 relative z-20 pb-20">
        {/* Search Panel */}
        <div className="bg-white/98 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-100 mb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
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
              <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="input-field appearance-none font-bold text-[#8b0000]">
                <option value="">Any Type</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Component</label>
              <select value={component} onChange={(e) => setComponent(e.target.value)} className="input-field appearance-none">
                <option value="">Any Component</option>
                {COMPONENTS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={handleSearch} disabled={loading} className="btn-brand px-8 py-3.5 text-sm disabled:opacity-50">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Searching…</span>
              ) : (
                <span className="flex items-center gap-2"><Search size={17} /> Search Centers</span>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-5">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-red-50 border border-red-200 p-10 text-center">
            <AlertCircle className="mx-auto text-red-400 mb-4" size={44} />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Could not load centers</h3>
            <p className="text-red-600 font-medium mb-4">{error}</p>
            <button onClick={handleSearch} className="btn-brand text-sm px-6 py-2.5">Try Again</button>
          </div>
        ) : hasSearched && results.length === 0 ? (
          <div className="rounded-3xl bg-white border border-gray-200 shadow-sm p-14 text-center animate-fade-in">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="text-amber-400" size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No blood stock found here</h3>
            <p className="text-gray-500 max-w-md mx-auto font-medium mb-6">
              The search worked, but no registered centers in <strong>{selectedDistrict}, {selectedState}</strong> currently have matching inventory on record.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <button
                onClick={() => { setBloodGroup(''); setComponent(''); handleSearch({ bloodGroup: '', component: '' }); }}
                className="btn-brand text-sm px-6 py-2.5"
              >
                <Search size={15} /> Show All Centers
              </button>
              <p className="text-xs text-gray-400 font-medium">Try selecting "Any Type" and "Any Component" to see all registered centers.</p>
            </div>
          </div>
        ) : hasSearched && results.length > 0 ? (
          <div className="space-y-5 animate-fade-in">
            <p className="text-sm font-semibold text-gray-500">{results.length} center{results.length !== 1 ? 's' : ''} found in {selectedDistrict}</p>
            {results.map((center) => (
              <div key={center.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <div className="h-1 w-full bg-gradient-to-r from-[#8b0000] to-red-400"></div>
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-red-100 transition-colors">
                        <Building2 size={24} className="text-[#8b0000]" />
                      </div>
                      <div>
                        <h2 className="text-xl font-black text-gray-900 group-hover:text-[#8b0000] transition-colors mb-1">{center.name}</h2>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 font-medium">
                          <span className="flex items-center gap-1"><MapPin size={13} className="text-red-400" /> {center.address}</span>
                          <span className="text-gray-300 hidden sm:inline">·</span>
                          <span className="font-semibold text-gray-700">{center.district}, {center.state}</span>
                        </div>
                        {center.phone && (
                          <a href={`tel:${center.phone}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 mt-2 hover:bg-emerald-100 transition-colors">
                            <Phone size={11} /> {center.phone}
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 bg-red-50 text-[#8b0000] border border-red-100 text-sm font-bold px-4 py-1.5 rounded-full">
                        <Droplet size={14} fill="currentColor" /> {center.inventory.length} Types Available
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${center.name}, ${center.address}, ${center.district}, ${center.state}, India`)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-[#8b0000] transition-colors"
                      >
                        <Navigation size={12} /> Get Directions
                      </a>
                    </div>
                  </div>

                  <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {center.inventory.map((item) => (
                      <div key={`${center.id}-${item.bloodGroup}-${item.component}`} className={`bg-gradient-to-br rounded-2xl border p-4 transition-all hover:shadow-md ${unitColor(item.units)}`}>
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
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white/60 border border-dashed border-gray-300 p-16 text-center backdrop-blur-sm animate-fade-in">
            <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
              <MapPin className="text-red-300" size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Search Blood Centers</h3>
            <p className="text-gray-500 max-w-lg mx-auto font-medium">Select your state and district to see registered blood banks with live stock.</p>
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default BloodCenters
