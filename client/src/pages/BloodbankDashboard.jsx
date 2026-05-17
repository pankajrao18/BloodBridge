import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { io } from 'socket.io-client'
import { Activity, Users, PlusCircle, Bell, Search, MapPin, Database, X, CheckCircle, AlertCircle } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'
import stateData from '../data/states.json'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// FIX: Replace all alert() with this toast component
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000)
    return () => clearTimeout(t)
  }, [onClose])
  const colors = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  }
  return (
    <div className={`fixed top-20 right-4 z-50 max-w-sm w-full px-5 py-4 rounded-2xl shadow-lg border flex items-start gap-3 animate-slide-right ${colors[type] || colors.info}`}>
      {type === 'success' ? <CheckCircle size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
      <span className="font-semibold text-sm flex-1">{message}</span>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 transition-opacity"><X size={16} /></button>
    </div>
  )
}

function BloodbankDashboard() {
  const [user, setUser] = useState(null)
  const [requests, setRequests] = useState([])
  const [donors, setDonors] = useState([])
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [loadingAi, setLoadingAi] = useState(false)
  const [loadingRequests, setLoadingRequests] = useState(true) // FIX: separate loading states
  const [activeTab, setActiveTab] = useState('requests')
  const [notification, setNotification] = useState(null)
  // FIX: Replaced alert() with toast state
  const [toast, setToast] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const [selectedState, setSelectedState] = useState('Madhya Pradesh')
  const [form, setForm] = useState({
    bloodGroup: '',
    urgency: 'normal',
    message: '',
    city: 'Bhopal'
  })
  const socketRef = useRef(null)
  const navigate = useNavigate()

  const showToast = (message, type = 'info') => setToast({ message, type })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')

    if (!userData || !token) { navigate('/login'); return }

    let parsedUser
    try { parsedUser = JSON.parse(userData) } catch { navigate('/login'); return }

    if (parsedUser.role !== 'bloodbank') { navigate('/'); return }

    setUser(parsedUser)
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

    fetchRequests()
    fetchDonors()

    socketRef.current = io(API, { transports: ['websocket', 'polling'] })
    socketRef.current.emit('join', parsedUser._id)
    socketRef.current.on('newRequest', (data) => {
      setNotification(data.message)
      setTimeout(() => setNotification(null), 5000)
      fetchRequests()
    })

    return () => { if (socketRef.current) socketRef.current.disconnect() }
  }, [navigate])

  const fetchRequests = async () => {
    setLoadingRequests(true)
    try {
      const res = await axios.get(`${API}/api/requests`)
      setRequests(res.data)
    } catch (err) {
      console.error('Failed to fetch requests:', err.message)
    } finally {
      setLoadingRequests(false)
    }
  }

  const fetchDonors = async () => {
    try {
      const res = await axios.get(`${API}/api/donors`)
      setDonors(res.data)
    } catch (err) {
      console.error('Failed to fetch donors:', err.message)
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleStateChange = (e) => {
    const newState = e.target.value
    setSelectedState(newState)
    const firstDist = stateData.states.find(s => s.state === newState)?.districts[0] || ''
    setForm({ ...form, city: firstDist })
  }

  const handleCreateRequest = async (e) => {
    e.preventDefault()
    if (!form.bloodGroup) { showToast('Please select a blood group.', 'error'); return }
    if (!form.city) { showToast('Please select a target district.', 'error'); return }
    try {
      await axios.post(`${API}/api/requests`, form)
      setForm({ bloodGroup: '', urgency: 'normal', message: '', city: stateData.states.find(s => s.state === selectedState)?.districts[0] || '' })
      showToast('Request published! Matching donors have been notified.', 'success')
      setActiveTab('requests')
      fetchRequests()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create request', 'error')
    }
  }

  const handleDeleteRequest = async (id) => {
    // FIX: Replaced window.confirm with inline confirm UI (deleteConfirm state)
    try {
      await axios.delete(`${API}/api/requests/${id}`)
      setRequests(requests.filter(r => r._id !== id))
      if (aiAnalysis?.forReq === id) setAiAnalysis(null)
      setDeleteConfirm(null)
      showToast('Request record removed.', 'success')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete request', 'error')
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`${API}/api/requests/${id}`, { status })
      fetchRequests()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error')
    }
  }

  const handleAiMatch = async (req) => {
    setLoadingAi(true)
    setAiAnalysis(null)
    try {
      const res = await axios.post(`${API}/api/requests/ai-match`, {
        requestId: req._id,
        bloodGroup: req.bloodGroup,
        city: req.city,
        urgency: req.urgency,
        message: req.message
      })
      setAiAnalysis({ forReq: req._id, data: res.data })
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to run AI matching', 'error')
    } finally {
      setLoadingAi(false)
    }
  }

  const districts = stateData.states.find(s => s.state === selectedState)?.districts || []

  return (
    <MainLayout>
      {/* FIX: Toast replaces all alert() */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="bg-gray-50 min-h-[calc(100vh-80px)] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          {/* Header — FIX: removed erroneous absolute positioning on inner div */}
          <div className="mb-8 rounded-[32px] bg-[#8b0000] p-6 shadow-2xl border border-red-600 text-white overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.12),transparent_35%)] pointer-events-none"></div>
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold uppercase tracking-[0.2em] text-red-100 mb-3">
                Blood Center Operations
              </span>
              <h1 className="text-3xl md:text-4xl font-black leading-tight">Center Dashboard</h1>
              <p className="mt-2 text-red-100 font-medium text-sm">{user?.name} · {user?.city}</p>
            </div>
          </div>

          {notification && (
            <div className="bg-white border-l-4 border-red-500 text-gray-800 px-6 py-4 rounded-xl shadow-md mb-6 flex items-center gap-3 animate-slide-right">
              <Bell className="text-red-500 shrink-0" size={18} />
              <span className="font-semibold text-sm">Live Update: {notification}</span>
            </div>
          )}

          {/* FIX: Tabs — added overflow-x-auto for mobile so tabs don't break layout */}
          <div className="overflow-x-auto pb-1 mb-6">
            <div className="flex bg-white rounded-2xl shadow-sm p-1.5 w-max min-w-full border border-gray-100">
              {[
                { id: 'requests', label: 'Active Requests', icon: Activity },
                { id: 'donors', label: 'Donor Database', icon: Users },
                { id: 'create', label: 'New Request', icon: PlusCircle }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-red-50 text-[#8b0000] shadow-sm'
                      : 'bg-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon size={16} /> {tab.label}
                  {tab.id === 'requests' && requests.length > 0 && (
                    <span className="ml-1 bg-red-100 text-red-700 text-[10px] font-black px-1.5 py-0.5 rounded-full">{requests.length}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab: Requests */}
          {activeTab === 'requests' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Activity className="text-red-600" size={20} /> Blood Requests
                </h2>
                <span className="bg-gray-50 border border-gray-200 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
                  {requests.length} total
                </span>
              </div>

              {/* FIX: added loading state for requests panel */}
              {loadingRequests ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="border border-gray-100 rounded-xl p-6 animate-pulse">
                      <div className="flex gap-4 mb-4">
                        <div className="skeleton w-16 h-16 rounded-xl shrink-0"></div>
                        <div className="flex-1 space-y-2">
                          <div className="skeleton h-4 w-32 rounded"></div>
                          <div className="skeleton h-3 w-48 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
                  <p className="text-gray-400 font-medium">No open requirements at this time.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {requests.map((req) => (
                    <div key={req._id} className="border border-gray-100 rounded-xl p-6 bg-white shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                      {req.urgency === 'critical' && <div className="absolute top-0 left-0 w-1 h-full bg-red-600 rounded-l-xl"></div>}

                      <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                        <div className="flex items-start gap-4">
                          <div className="bg-gray-50 border border-gray-100 text-[#8b0000] font-black text-2xl w-16 h-16 rounded-xl flex items-center justify-center shrink-0">
                            {req.bloodGroup}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                                req.urgency === 'critical' ? 'bg-red-50 text-red-700 border border-red-200' :
                                req.urgency === 'urgent'   ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                                'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}>{req.urgency}</span>
                              <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-100">
                                <MapPin size={10} /> {req.city}
                              </span>
                            </div>
                            <span className={`text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${req.status === 'open' ? 'text-blue-600' : 'text-gray-400'}`}>
                              Status: <span className="normal-case font-semibold">{req.status}</span>
                            </span>
                          </div>
                        </div>

                        {/* FIX: Inline delete confirmation instead of window.confirm */}
                        <div className="flex flex-col items-end gap-2">
                          {deleteConfirm === req._id ? (
                            <div className="flex gap-1.5">
                              <button onClick={() => handleDeleteRequest(req._id)} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-700 transition-colors">
                                Confirm Delete
                              </button>
                              <button onClick={() => setDeleteConfirm(null)} className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg font-bold hover:bg-gray-200 transition-colors">
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(req._id)}
                              className="text-red-400 hover:text-red-600 text-xs font-bold hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-red-100"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {req.message && (
                        <div className="bg-gray-50 p-4 rounded-xl text-gray-700 text-sm font-medium mb-4 border border-gray-100 italic">
                          "{req.message}"
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100">
                        <div className="flex flex-wrap gap-2">
                          {['open', 'fulfilled', 'closed'].map(s => (
                            <button
                              key={s}
                              onClick={() => handleStatusUpdate(req._id, s)}
                              disabled={req.status === s}
                              className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors capitalize ${
                                req.status === s
                                  ? 'bg-gray-100 text-gray-400 cursor-default'
                                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              Mark {s}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-3">
                          {aiAnalysis?.forReq === req._id && (
                            <span className="text-xs text-indigo-700 font-bold bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">Analysis Ready</span>
                          )}
                          <button
                            onClick={() => handleAiMatch(req)}
                            disabled={loadingAi}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
                          >
                            {loadingAi && aiAnalysis === null
                              ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Scanning…</>
                              : <><Search size={14} /> AI Match</>
                            }
                          </button>
                        </div>
                      </div>

                      {/* AI Results */}
                      {aiAnalysis?.forReq === req._id && (
                        <div className="mt-5 p-5 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Database className="text-indigo-600" size={16} />
                              <p className="font-black text-xs uppercase tracking-wider text-indigo-900">AI Matchmaker Results</p>
                            </div>
                            {aiAnalysis.data.isMock && (
                              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium border border-yellow-200">Fallback Mode</span>
                            )}
                          </div>

                          <p className="bg-white p-4 rounded-xl text-indigo-900 shadow-sm border border-indigo-50 text-sm font-medium leading-relaxed mb-4">
                            {aiAnalysis.data.aiMessage}
                          </p>

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-white p-3 rounded-xl border border-indigo-50">
                              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-1">Compatible Donors</p>
                              <p className="text-2xl font-black text-indigo-900">{aiAnalysis.data.totalCompatible || aiAnalysis.data.shortlistedDonors?.length || 0}</p>
                            </div>
                            <div className="bg-white p-3 rounded-xl border border-indigo-50">
                              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-1">Total Available</p>
                              <p className="text-2xl font-black text-indigo-900">{aiAnalysis.data.totalAvailable || 0}</p>
                            </div>
                          </div>

                          {aiAnalysis.data.shortlistedDonors?.length > 0 && (
                            <div>
                              <p className="font-bold text-xs text-indigo-800 mb-3 uppercase tracking-wide">Recommended Donors</p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {aiAnalysis.data.shortlistedDonors.map(d => (
                                  <div key={d._id} className="bg-white px-4 py-3 rounded-xl border border-indigo-50 shadow-sm flex justify-between items-center hover:border-indigo-200 transition-colors">
                                    <div>
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-gray-900 text-sm">{d.name}</span>
                                        <span className="bg-red-50 text-[#8b0000] text-[10px] font-black px-1.5 py-0.5 rounded border border-red-100">{d.bloodGroup}</span>
                                      </div>
                                      <p className="text-xs font-medium text-gray-500">{d.phone}</p>
                                      {d.availabilityDays && (
                                        <p className="text-xs text-emerald-600 font-medium mt-0.5">Available {d.availabilityDays}d</p>
                                      )}
                                    </div>
                                    <button
                                      onClick={() => window.open(`tel:${d.phone}`, '_blank')}
                                      className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold transition-colors"
                                    >
                                      Call
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {(!aiAnalysis.data.shortlistedDonors || aiAnalysis.data.shortlistedDonors.length === 0) && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                              <p className="text-sm text-yellow-800 font-medium">
                                No compatible donors found locally. Consider expanding the search area or organizing a blood drive.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Donors */}
          {activeTab === 'donors' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Users className="text-red-600" size={20} /> Donor Database
                </h2>
                <span className="text-xs font-bold text-gray-500">{donors.length} registered</span>
              </div>

              {donors.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
                  <p className="text-gray-400 font-medium">No donors found in the regional network.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {donors.map((donor) => (
                    <div key={donor._id} className="border border-gray-100 bg-gray-50 rounded-xl p-5 hover:bg-white transition-colors hover:shadow-sm">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-gray-900">{donor.name}</p>
                          <p className="text-gray-500 text-xs font-medium mt-1 flex items-center gap-1"><MapPin size={10} /> {donor.city}</p>
                        </div>
                        <span className="bg-[#8b0000] text-white font-black px-3 py-1.5 rounded-lg text-sm shadow-sm">{donor.bloodGroup}</span>
                      </div>
                      <div className="flex justify-between items-end mt-4 pt-4 border-t border-gray-100/50">
                        <p className="text-gray-900 font-medium text-sm">{donor.phone}</p>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${donor.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'}`}>
                          {donor.isAvailable ? 'Available' : 'Cooldown'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Create Request */}
          {activeTab === 'create' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 max-w-2xl">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-gray-900 mb-2">Publish Blood Request</h2>
                <p className="text-gray-500 font-medium">Broadcast an urgent requirement to nearby registered donors.</p>
              </div>

              <form onSubmit={handleCreateRequest} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Required Blood Group *</label>
                    <select
                      name="bloodGroup"
                      className="input-field"
                      value={form.bloodGroup}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Group</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Target State</label>
                    <select className="input-field" value={selectedState} onChange={handleStateChange} required>
                      {stateData.states.map((s, i) => (
                        <option key={i} value={s.state}>{s.state}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Target District *</label>
                    <select name="city" className="input-field" value={form.city} onChange={handleChange} required>
                      {districts.map((d, i) => (
                        <option key={i} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Priority Level</label>
                  <div className="flex flex-wrap gap-3">
                    {['normal', 'urgent', 'critical'].map(lvl => (
                      <label key={lvl} className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 px-4 py-3 border rounded-xl cursor-pointer transition-all ${
                        form.urgency === lvl
                          ? 'bg-red-50 border-red-500 shadow-sm'
                          : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-gray-300'
                      }`}>
                        <input type="radio" name="urgency" value={lvl} onChange={handleChange} checked={form.urgency === lvl} className="hidden" />
                        <span className={`font-bold capitalize text-sm ${form.urgency === lvl ? 'text-red-700' : 'text-gray-600'}`}>{lvl}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Additional Medical Details</label>
                  <textarea
                    name="message"
                    className="input-field resize-none"
                    value={form.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Provide specific requirements (e.g. Platelets needed for Dengue patient at City Hospital)."
                  />
                </div>

                <button type="submit" className="w-full btn-brand py-4 text-base">
                  <PlusCircle size={20} /> Publish Request
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* Floating AI Button */}
      {requests.some(r => r.status === 'open') && (
        <button
          onClick={() => {
            setActiveTab('requests')
            const targetReq = requests.find(r => r.urgency === 'critical' && r.status === 'open') || requests.find(r => r.status === 'open')
            if (targetReq) { handleAiMatch(targetReq); window.scrollTo({ top: 300, behavior: 'smooth' }) }
          }}
          className="fixed bottom-8 right-8 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-4 rounded-full shadow-[0_10px_40px_rgba(79,70,229,0.4)] flex items-center gap-3 transition-transform hover:scale-105 z-40 border-2 border-indigo-400/30"
          title="Auto-scan most critical request"
        >
          <Database size={22} />
          <span className="font-bold pr-1 hidden sm:block text-sm">AI Match</span>
        </button>
      )}
    </MainLayout>
  )
}

export default BloodbankDashboard
