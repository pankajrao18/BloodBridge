import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { io } from 'socket.io-client'
import { ShieldCheck, Activity, User, MapPin, Bell, Inbox, AlertCircle, Phone, ArrowRight, HeartHandshake } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function CaretakerDashboard() {
  const [user, setUser] = useState(null)
  const [requests, setRequests] = useState([])
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)
  const socketRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (!userData || !token) { navigate('/login'); return }
    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'caretaker') { navigate('/'); return }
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
      setNotification(data.message)
      setTimeout(() => setNotification(null), 6000)
      fetchRequests()
    })
    return () => { if (socketRef.current) socketRef.current.disconnect() }
  }, [navigate])

  const activeRequests = requests.filter(r => r.status === 'open' || r.status === 'urgent')

  const urgencyBorder = { critical: 'border-l-red-500', urgent: 'border-l-orange-400', normal: 'border-l-emerald-400' }
  const urgencyBadge  = { critical: 'badge-critical', urgent: 'badge-urgent', normal: 'badge-normal' }

  return (
    <MainLayout>
      <div className="bg-gray-50 min-h-[calc(100vh-80px)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-900 to-teal-800 text-white py-10 px-4 relative overflow-hidden">
          <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="max-w-5xl mx-auto relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-teal-300 text-xs font-bold uppercase tracking-widest mb-1">Caretaker Dashboard</p>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                <p className="text-teal-200 font-medium mt-1 text-sm">Monitor requests · Track blood availability · Help your loved ones</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-teal-300 uppercase tracking-widest">Tracked</p>
                  <p className="text-3xl font-black">{activeRequests.length}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-teal-300 uppercase tracking-widest">Total</p>
                  <p className="text-3xl font-black">{requests.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className="mx-4 md:mx-auto max-w-5xl mt-4 px-5 py-4 rounded-2xl shadow-lg flex items-center gap-3 animate-slide-right border bg-teal-50 border-teal-200 text-teal-800">
            <Bell size={18} className="shrink-0 animate-pulse-soft" />
            <span className="font-semibold text-sm">Live Update: {notification}</span>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left: Profile */}
            <div className="lg:col-span-1 space-y-5">
              <div className="card p-6 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 text-teal-50">
                  <ShieldCheck size={100} fill="currentColor" />
                </div>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <User size={14} /> Identity
                </h2>
                <div className="space-y-4 relative z-10">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Caretaker Name</p>
                    <p className="font-black text-gray-900 text-lg">{user?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Contact</p>
                    <p className="font-medium text-gray-700 flex items-center gap-1.5">
                      <Phone size={13} className="text-gray-400" /> {user?.phone || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Location</p>
                    <p className="font-medium text-gray-700 flex items-center gap-1.5">
                      <MapPin size={13} className="text-gray-400" /> {user?.city || '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-teal-800 text-sm mb-1">Your Role</p>
                    <p className="text-teal-700 text-xs font-medium leading-relaxed">
                      You represent patients in medical need. You'll receive real-time notifications when blood matches are found or when new requests are posted in your area.
                    </p>
                  </div>
                </div>
              </div>

              <Link to="/availability" className="flex items-center justify-center gap-2 w-full bg-teal-700 hover:bg-teal-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-teal-900/20 text-sm">
                <HeartHandshake size={16} /> Find Blood Now <ArrowRight size={16} />
              </Link>
            </div>

            {/* Right: Requests */}
            <div className="lg:col-span-2">
              <div className="card min-h-[500px]">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
                    <Activity className="text-teal-600" size={20} /> Tracked Open Requests
                  </h2>
                  <span className="badge-open">{activeRequests.length} active</span>
                </div>

                <div className="p-6">
                  {loading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="border border-gray-100 rounded-2xl p-5 animate-pulse">
                          <div className="flex gap-3 mb-3">
                            <div className="skeleton w-12 h-12 rounded-xl shrink-0"></div>
                            <div className="flex-1 space-y-2">
                              <div className="skeleton h-4 w-20 rounded"></div>
                              <div className="skeleton h-3 w-32 rounded"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : activeRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mb-5">
                        <Inbox className="text-teal-300" size={44} />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800 mb-2">No pending requests tracked</h3>
                      <p className="text-gray-500 text-sm max-w-xs font-medium">When a center registers a request in your area, the details will appear here with live updates.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeRequests.map((req) => (
                        <div key={req._id} className={`border-l-4 ${urgencyBorder[req.urgency] || 'border-l-gray-300'} bg-white rounded-r-2xl rounded-l border border-gray-100 p-5 hover:shadow-md transition-all`}>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                            <div className="flex items-center gap-3">
                              <div className="font-black text-xl w-12 h-12 rounded-xl flex items-center justify-center bg-gray-100 text-gray-800 shadow-sm">
                                {req.bloodGroup}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={urgencyBadge[req.urgency] || 'badge-normal'}>{req.urgency}</span>
                                </div>
                                <p className="text-xs text-gray-500 font-semibold flex items-center gap-1">
                                  <MapPin size={11} /> {req.city}
                                </p>
                              </div>
                            </div>
                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${req.status === 'open' ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-gray-100 text-gray-500'}`}>
                              {req.status}
                            </span>
                          </div>

                          {req.message && (
                            <p className="text-gray-600 text-sm italic font-medium bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100 mt-3">
                              "{req.message}"
                            </p>
                          )}

                          <div className="mt-4 flex gap-2">
                            <button
                              onClick={() => {
                                if (req.requestedBy?.phone) window.open(`tel:${req.requestedBy.phone}`)
                              }}
                              className="flex items-center gap-1.5 text-xs font-bold bg-teal-50 text-teal-700 hover:bg-teal-100 px-4 py-2 rounded-lg transition-colors border border-teal-200"
                            >
                              <Phone size={12} /> Contact Center
                            </button>
                          </div>
                        </div>
                      ))}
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

export default CaretakerDashboard
