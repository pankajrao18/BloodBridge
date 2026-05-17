import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { io } from 'socket.io-client'
import { Heart, Activity, User, MapPin, Bell, Search, Info, Droplet, ArrowRight } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const urgencyConfig = {
  critical: { cls: 'badge-critical', border: 'border-l-red-500' },
  urgent:   { cls: 'badge-urgent',   border: 'border-l-orange-400' },
  normal:   { cls: 'badge-normal',   border: 'border-l-emerald-500' },
}

function PatientDashboard() {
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
    if (parsedUser.role !== 'patient') { navigate('/'); return }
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

  const allRequests = requests
  const matchingRequests = requests.filter(r => r.bloodGroup === user?.bloodGroup)

  return (
    <MainLayout>
      <div className="bg-gray-50 min-h-[calc(100vh-80px)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white py-10 px-4 relative overflow-hidden">
          <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="max-w-5xl mx-auto relative z-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-1">Patient Dashboard</p>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                <p className="text-blue-200 font-medium mt-1 text-sm">Track blood requests · See compatible donors · Stay informed</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-blue-300 uppercase tracking-widest">Blood Type</p>
                  <div className="flex items-center gap-1.5 justify-center mt-1">
                    <Droplet size={16} fill="currentColor" className="text-red-400" />
                    <p className="text-2xl font-black">{user?.bloodGroup || '—'}</p>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
                  <p className="text-xs font-bold text-blue-300 uppercase tracking-widest">Matching</p>
                  <p className="text-3xl font-black">{matchingRequests.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className="mx-4 md:mx-auto max-w-5xl mt-4 px-5 py-4 rounded-2xl shadow-lg flex items-center gap-3 animate-slide-right border bg-blue-50 border-blue-200 text-blue-800">
            <Bell size={18} className="shrink-0 animate-pulse-soft" />
            <span className="font-semibold text-sm">Live Update: {notification}</span>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left: Profile */}
            <div className="lg:col-span-1 space-y-5">
              <div className="card p-6 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 text-blue-50">
                  <User size={100} fill="currentColor" />
                </div>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-5 flex items-center gap-2">
                  <User size={14} /> Profile
                </h2>
                <div className="space-y-4 relative z-10">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Full Name</p>
                    <p className="font-black text-gray-900 text-lg">{user?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Required Blood</p>
                    <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-xl font-black text-lg border border-blue-100">
                      <Droplet size={14} fill="currentColor" /> {user?.bloodGroup || '—'}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Location</p>
                    <p className="font-medium text-gray-700 flex items-center gap-1.5">
                      <MapPin size={13} className="text-gray-400" /> {user?.city || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Phone</p>
                    <p className="font-medium text-gray-700">{user?.phone || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-blue-800 text-sm mb-1">How it works</p>
                    <p className="text-blue-700 text-xs font-medium leading-relaxed">
                      Blood banks and donors in <strong>{user?.city}</strong> can see your blood type requirement. When a match is found, you'll receive a real-time notification.
                    </p>
                  </div>
                </div>
              </div>

              <Link to="/availability" className="btn-brand w-full py-3.5 text-sm">
                <Search size={16} /> Find Blood Banks Near Me <ArrowRight size={16} />
              </Link>
            </div>

            {/* Right: Requests */}
            <div className="lg:col-span-2">
              <div className="card min-h-[500px]">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
                    <Activity className="text-blue-600" size={20} /> Community Blood Requests
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="badge-open">{allRequests.length} total</span>
                    {matchingRequests.length > 0 && (
                      <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {matchingRequests.length} match your type
                      </span>
                    )}
                  </div>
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
                  ) : allRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-5">
                        <Search className="text-blue-300" size={44} />
                      </div>
                      <h3 className="text-lg font-bold text-gray-800 mb-2">No active requests right now</h3>
                      <p className="text-gray-500 text-sm max-w-xs font-medium">The network in your area is currently stable. You'll be notified in real-time when activity occurs.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {allRequests.map((req) => {
                        const cfg = urgencyConfig[req.urgency] || urgencyConfig.normal
                        const isMatch = req.bloodGroup === user?.bloodGroup
                        return (
                          <div key={req._id} className={`border-l-4 ${cfg.border} bg-white rounded-r-2xl rounded-l border border-gray-100 p-5 hover:shadow-md transition-all ${isMatch ? 'ring-1 ring-blue-200' : ''}`}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`font-black text-xl w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${isMatch ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                  {req.bloodGroup}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className={cfg.cls}>{req.urgency}</span>
                                    {isMatch && <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Matches You</span>}
                                  </div>
                                  <p className="text-xs text-gray-500 font-semibold flex items-center gap-1">
                                    <MapPin size={11} /> {req.city}
                                  </p>
                                </div>
                              </div>
                              <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${req.status === 'open' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-gray-100 text-gray-500'}`}>
                                {req.status}
                              </span>
                            </div>
                            {req.message && (
                              <p className="text-gray-600 text-sm italic font-medium bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100 mt-3">
                                "{req.message}"
                              </p>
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

export default PatientDashboard
