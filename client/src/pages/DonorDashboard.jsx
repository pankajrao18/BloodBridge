import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { io } from 'socket.io-client'
import { Heart, Activity, Droplet, MapPin, Bell, CheckCircle, Clock, User, Calendar, AlertTriangle, TrendingUp } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const urgencyConfig = {
  critical: { label: 'Critical', cls: 'badge-critical', bg: 'bg-red-50 border-red-200', accent: 'bg-red-600' },
  urgent:   { label: 'Urgent',   cls: 'badge-urgent',   bg: 'bg-orange-50 border-orange-200', accent: 'bg-orange-500' },
  normal:   { label: 'Normal',   cls: 'badge-normal',   bg: 'bg-emerald-50 border-emerald-200', accent: 'bg-emerald-500' },
}

function DonorDashboard() {
  const [user, setUser] = useState(null)
  const [requests, setRequests] = useState([])
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState(null)
  const socketRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (!userData || !token) { navigate('/login'); return }
    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'donor') { navigate('/'); return }
    setUser(parsedUser)
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

    const fetchRequests = async () => {
      setLoading(true)
      try {
        const res = await axios.get(`${API}/api/requests`)
        setRequests(res.data)
      } catch (err) {
        console.error('Failed to fetch requests:', err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchRequests()

    socketRef.current = io(API, { transports: ['websocket', 'polling'] })
    socketRef.current.emit('join', parsedUser._id)
    socketRef.current.on('newRequest', (data) => {
      showNotification(data.message, 'info')
      fetchRequests()
    })
    socketRef.current.on('requestAccepted', (data) => {
      showNotification(data.message, 'success')
    })
    return () => { if (socketRef.current) socketRef.current.disconnect() }
  }, [navigate])

  const showNotification = (msg, type = 'info') => {
    setNotification({ msg, type })
    setTimeout(() => setNotification(null), 5000)
  }

  const toggleAvailability = async () => {
    try {
      const res = await axios.put(`${API}/api/auth/availability`, { isAvailable: !user.isAvailable })
      if (res.data.user) { setUser(res.data.user); localStorage.setItem('user', JSON.stringify(res.data.user)) }
    } catch (err) { console.error('Failed to update availability:', err.message) }
  }

  const updateAvailabilityDates = async (fromDate, toDate) => {
    try {
      const res = await axios.put(`${API}/api/auth/availability`, { availableFrom: fromDate, availableTo: toDate })
      if (res.data.user) { setUser(res.data.user); localStorage.setItem('user', JSON.stringify(res.data.user)) }
    } catch (err) { console.error('Failed to update availability dates:', err.message) }
  }

  const acceptRequest = async (requestId) => {
    setAcceptingId(requestId)
    try {
      const res = await axios.put(`${API}/api/requests/${requestId}/accept`)
      if (res.data.request) {
        setRequests((prev) => prev.map((req) => req._id === requestId ? { ...req, status: 'accepted', acceptedBy: user._id, acceptedAt: new Date() } : req))
        showNotification('Request accepted! The patient has been notified. Thank you, hero! 🎉', 'success')
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to accept request', 'error')
    } finally {
      setAcceptingId(null)
    }
  }

  const relevantRequests = requests.filter((r) =>
    r.status === 'open' || (r.status === 'accepted' && String(r.acceptedBy) === String(user?._id))
  )
  const myAccepted = relevantRequests.filter((r) => r.status === 'accepted')
  const openRequests = relevantRequests.filter((r) => r.status === 'open')

  const isAvailabilityExpired = user?.availableTo && new Date() > new Date(user.availableTo)

  return (
    <MainLayout>
      <div className="bg-gray-50 min-h-[calc(100vh-80px)]">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#8b0000] to-red-900 text-white py-10 px-4 relative overflow-hidden">
          <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="max-w-5xl mx-auto relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-red-300 text-xs font-bold uppercase tracking-widest mb-1">Donor Dashboard</p>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                <p className="text-red-200 font-medium mt-1 text-sm">Manage your availability · Accept blood requests · Save lives</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-red-300 uppercase tracking-widest">Open Requests</p>
                  <p className="text-3xl font-black">{openRequests.length}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-red-300 uppercase tracking-widest">Accepted</p>
                  <p className="text-3xl font-black">{myAccepted.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mx-4 md:mx-auto max-w-5xl mt-4 px-5 py-4 rounded-2xl shadow-lg flex items-center gap-3 animate-slide-right border ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            notification.type === 'error'   ? 'bg-red-50 border-red-200 text-red-800' :
            'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <Bell size={18} className="shrink-0 animate-pulse-soft" />
            <span className="font-semibold text-sm">{notification.msg}</span>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Left: Profile & Availability ── */}
            <div className="lg:col-span-1 space-y-5">
              {/* Profile Card */}
              <div className="card p-6 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 text-red-50">
                  <Heart size={100} fill="currentColor" />
                </div>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <User size={14} /> Profile
                </h2>
                <div className="space-y-4 relative z-10">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Name</p>
                    <p className="font-black text-gray-900 text-lg">{user?.name}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Blood Group</p>
                      <div className="inline-flex items-center gap-1.5 bg-red-50 text-[#8b0000] px-3 py-1.5 rounded-full font-black text-base border border-red-100">
                        <Droplet size={13} fill="currentColor" /> {user?.bloodGroup || '—'}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Location</p>
                      <p className="font-medium text-gray-700 flex items-center gap-1">
                        <MapPin size={13} className="text-gray-400" /> {user?.city || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <TrendingUp size={14} className={user?.isAvailable ? 'text-emerald-500' : 'text-gray-400'} />
                    <span className={`text-xs font-bold ${user?.isAvailable ? 'text-emerald-600' : 'text-gray-400'}`}>
                      {user?.isAvailable ? 'Currently Available' : 'Not Available'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Availability Card */}
              <div className="card p-6">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <Activity size={14} /> Availability
                </h2>

                {isAvailabilityExpired && (
                  <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-3 py-2.5 rounded-xl mb-4">
                    <AlertTriangle size={14} /> Your availability period has expired.
                  </div>
                )}

                {/* Toggle */}
                <div className="flex items-center justify-between bg-gray-50 p-3.5 rounded-xl border border-gray-100 mb-5">
                  <div>
                    <p className="text-sm font-bold text-gray-700">Quick Toggle</p>
                    <p className="text-xs text-gray-400 font-medium">Show up in donor searches</p>
                  </div>
                  <button
                    onClick={toggleAvailability}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8b0000] focus-visible:ring-offset-2 ${user?.isAvailable ? 'bg-emerald-500' : 'bg-gray-300'}`}
                    aria-label="Toggle availability"
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${user?.isAvailable ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                {/* Date Range */}
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Calendar size={12} /> Availability Period
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[{ label: 'From', key: 'availableFrom' }, { label: 'To', key: 'availableTo' }].map(({ label, key }) => (
                      <div key={key}>
                        <label className="block text-[10px] font-medium text-gray-400 mb-1">{label} Date</label>
                        <input
                          type="date"
                          className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 bg-gray-50"
                          defaultValue={user?.[key] ? new Date(user[key]).toISOString().split('T')[0] : ''}
                          onChange={(e) => {
                            const val = e.target.value
                            const other = user?.[key === 'availableFrom' ? 'availableTo' : 'availableFrom']
                            if (val && other) {
                              key === 'availableFrom'
                                ? updateAvailabilityDates(val, new Date(other).toISOString().split('T')[0])
                                : updateAvailabilityDates(new Date(other).toISOString().split('T')[0], val)
                            }
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  {user?.availableFrom && user?.availableTo && (
                    <p className={`text-xs font-medium mt-3 flex items-center gap-1.5 ${isAvailabilityExpired ? 'text-red-500' : 'text-emerald-600'}`}>
                      <Clock size={11} />
                      {isAvailabilityExpired
                        ? `Expired ${new Date(user.availableTo).toLocaleDateString()}`
                        : `Available until ${new Date(user.availableTo).toLocaleDateString()}`}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ── Right: Blood Requests ── */}
            <div className="lg:col-span-2">
              <div className="card min-h-[500px]">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
                    <Activity className="text-red-600" size={20} /> Live Blood Requests
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="badge-critical">{openRequests.length} open</span>
                    {myAccepted.length > 0 && <span className="badge-normal">{myAccepted.length} accepted</span>}
                  </div>
                </div>

                <div className="p-6">
                  {loading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="border border-gray-100 rounded-2xl p-5 animate-pulse">
                          <div className="flex gap-3 mb-3">
                            <div className="skeleton w-14 h-14 rounded-xl shrink-0"></div>
                            <div className="flex-1 space-y-2">
                              <div className="skeleton h-4 w-24 rounded"></div>
                              <div className="skeleton h-3 w-36 rounded"></div>
                            </div>
                          </div>
                          <div className="skeleton h-8 w-32 rounded-lg mt-3"></div>
                        </div>
                      ))}
                    </div>
                  ) : relevantRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-5">
                        <CheckCircle className="text-gray-300" size={44} />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800 mb-2">No active requests</h3>
                      <p className="text-gray-500 text-sm max-w-xs font-medium">There are no pending blood requests right now. You'll be notified via live updates when someone needs help.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {relevantRequests.map((req) => {
                        const cfg = urgencyConfig[req.urgency] || urgencyConfig.normal
                        const isAccepted = req.status === 'accepted'
                        return (
                          <div key={req._id} className={`border rounded-2xl p-5 transition-all hover:shadow-md ${isAccepted ? 'border-emerald-200 bg-emerald-50/50' : `border-gray-100 ${cfg.bg}`}`}>
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                              <div className="flex items-start gap-3">
                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md ${isAccepted ? 'bg-emerald-600' : 'bg-[#8b0000]'}`}>
                                  {req.bloodGroup}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                    <span className={isAccepted ? 'badge-normal' : cfg.cls}>
                                      {isAccepted ? '✓ Accepted' : cfg.label}
                                    </span>
                                    <span className="badge-open">{req.status}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                                    <MapPin size={11} /> {req.city}
                                    {req.acceptedAt && <><span className="text-gray-300">·</span><Clock size={11} /> {new Date(req.acceptedAt).toLocaleDateString()}</>}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {req.message && (
                              <div className="bg-white/70 backdrop-blur-sm border border-white px-4 py-3 rounded-xl text-sm text-gray-700 font-medium mb-4 italic">
                                "{req.message}"
                              </div>
                            )}

                            {req.status === 'open' ? (
                              <button
                                onClick={() => acceptRequest(req._id)}
                                disabled={acceptingId === req._id}
                                className="btn-brand text-sm px-5 py-2.5 disabled:opacity-50"
                              >
                                {acceptingId === req._id ? (
                                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>Accepting…</span>
                                ) : (
                                  <span className="flex items-center gap-2"><Heart size={15} /> Accept & Help</span>
                                )}
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-100 px-4 py-2.5 rounded-xl w-max border border-emerald-200">
                                <CheckCircle size={16} /> You Accepted This Request
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

export default DonorDashboard
