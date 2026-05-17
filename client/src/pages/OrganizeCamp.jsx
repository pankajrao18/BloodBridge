import { useState, useMemo } from 'react'
import MainLayout from '../components/layout/MainLayout'
import { MapPin, Calendar, HeartHandshake, CheckCircle, AlertCircle, Clock, Phone, Mail, Info } from 'lucide-react'
import stateData from '../data/states.json'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const OrganizeCamp = () => {
  const [selectedState, setSelectedState] = useState('Madhya Pradesh')
  const [selectedDistrict, setSelectedDistrict] = useState('Bhopal')
  const [form, setForm] = useState({
    organizerName: '',
    campDate: '',
    campTime: '',
    contactPhone: '',
    contactEmail: '',
    streetAddress: '',
    pincode: '',
    description: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [responseCamp, setResponseCamp] = useState(null)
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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.organizerName || !form.campDate || !form.streetAddress || !form.pincode || !form.contactPhone) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('You must be logged in to organize a camp. Please sign in first.')
      const res = await fetch(`${API}/api/camps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          organizerName: form.organizerName,
          state: selectedState,
          district: selectedDistrict,
          date: form.campDate,
          time: form.campTime,
          venue: `${form.streetAddress}, Pincode: ${form.pincode}`,
          description: form.description,
          contactPhone: form.contactPhone,
          contactEmail: form.contactEmail
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unable to submit camp.')
      setSubmitted(true)
      setResponseCamp(data.camp)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted && responseCamp) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-20 bg-gray-50">
          <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-10 text-center animate-fade-in-up">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-emerald-600" size={48} />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Camp Registered! 🎉</h2>
            <p className="text-gray-500 font-medium mb-8">Your donation camp has been submitted and will appear in the listings immediately.</p>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-left space-y-3 mb-8">
              {[
                ['Organizer', responseCamp.organizerName || '—'],
                ['Location', `${responseCamp.district}, ${responseCamp.state}`],
                ['Venue', responseCamp.venue],
                ['Date', responseCamp.date ? new Date(responseCamp.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="font-bold text-gray-700 text-sm min-w-[90px]">{k}:</span>
                  <span className="text-gray-600 text-sm font-medium">{v}</span>
                </div>
              ))}
            </div>
            <a href="/camps" className="btn-brand text-sm px-6 py-3 inline-flex">View All Camps</a>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#8b0000] to-red-950 text-white py-14 px-4 relative overflow-hidden">
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <HeartHandshake size={28} className="text-red-300" />
            <span className="text-xs font-bold text-red-300 uppercase tracking-widest">Community Initiative</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black mb-3 tracking-tight leading-tight">Organize a Donation Camp</h1>
          <p className="text-red-200 font-medium max-w-xl">Create a nearby donation event and help donors and patients connect faster. Each camp you organize could save dozens of lives.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-3xl py-10 -mt-6">
        {/* Info box */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6 flex gap-3">
          <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800 font-medium leading-relaxed">
            <strong>You must be logged in</strong> to submit a camp. Only you (the organizer) will be able to delete your camp listing later.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex items-center gap-3 text-red-700 animate-slide-right">
            <AlertCircle size={18} className="shrink-0" />
            <p className="text-sm font-semibold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 space-y-6">
          {/* Section: Organizer */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#8b0000] text-white text-xs font-black rounded-full flex items-center justify-center">1</span>
              Organizer Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Organizer Name *</label>
                <input name="organizerName" value={form.organizerName} onChange={handleChange} type="text" placeholder="Your name or organization" className="input-field" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Contact Phone *</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input name="contactPhone" value={form.contactPhone} onChange={handleChange} type="tel" placeholder="+91 XXXXX XXXXX" className="input-field pl-10" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Contact Email <span className="font-normal text-gray-400">(Optional)</span></label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input name="contactEmail" value={form.contactEmail} onChange={handleChange} type="email" placeholder="email@example.com" className="input-field pl-10" />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Event Details */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#8b0000] text-white text-xs font-black rounded-full flex items-center justify-center">2</span>
              Event Date & Time
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Camp Date *</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input name="campDate" value={form.campDate} onChange={handleChange} type="date" className="input-field pl-10" min={new Date().toISOString().split('T')[0]} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Start Time <span className="font-normal text-gray-400">(Optional)</span></label>
                <div className="relative">
                  <Clock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input name="campTime" value={form.campTime} onChange={handleChange} type="time" className="input-field pl-10" />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Location */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#8b0000] text-white text-xs font-black rounded-full flex items-center justify-center">3</span>
              Location
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">State</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select value={selectedState} onChange={handleStateChange} className="input-field pl-14 appearance-none">
                    {stateData.states.map((s, i) => <option key={i} value={s.state}>{s.state}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">District</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="input-field pl-14 appearance-none">
                    {availableDistricts.map((d, i) => <option key={i} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Street Address / Landmark *</label>
                <input name="streetAddress" value={form.streetAddress} onChange={handleChange} type="text" placeholder="e.g. Red Cross Building, Main St." className="input-field" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Pincode *</label>
                <input name="pincode" value={form.pincode} onChange={handleChange} type="text" pattern="[0-9]{6}" placeholder="e.g. 462001" className="input-field" required />
              </div>
            </div>
          </div>

          {/* Section: Description */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#8b0000] text-white text-xs font-black rounded-full flex items-center justify-center">4</span>
              Camp Description <span className="text-gray-400 font-normal text-xs">(Optional)</span>
            </h2>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Brief description of the camp, expected turnout, any special instructions, requirements etc."
              className="input-field resize-none"
            />
          </div>

          <button
            type="submit"
            id="organize-camp-submit"
            disabled={loading}
            className="w-full btn-brand py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2 justify-center"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Submitting Camp…</span>
            ) : (
              <span className="flex items-center gap-2 justify-center"><HeartHandshake size={20} /> Submit Camp for Listing</span>
            )}
          </button>
        </form>
      </div>
    </MainLayout>
  )
}

export default OrganizeCamp
