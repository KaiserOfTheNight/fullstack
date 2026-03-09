import React, { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../context/AuthContext'
import { axiosInstance } from '../lib/axios'
import { Calendar, Clock, MapPin, User, Home, Phone, Mail, ChevronRight, Check, X, Clock as PendingIcon, Edit, Trash2, Save, AlertTriangle, Camera } from 'lucide-react'
import { motion } from 'framer-motion'
import LoaderKora from '../components/loader'
import { toast } from 'react-hot-toast'
import { useSocket } from '../context/socket.context'
import QRCode from 'react-qr-code'

const Profile = () => {
  const { user, setUser } = useContext(AuthContext)
  const socket = useSocket()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: ''
  })
  const [imagePreview, setImagePreview] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [reservationToCancel, setReservationToCancel] = useState(null)
  const [reservationForQR, setReservationForQR] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [reservationsPerPage] = useState(3)

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await axiosInstance.get('/auth/reservations/all', {
          withCredentials: true
        })
        setReservations(response.data)
      } catch (error) {
        toast.error('Failed to load reservations')
        console.error('Error fetching reservations:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchReservations()
  }, [])

  // Socket event handling for real-time reservation updates
  useEffect(() => {
    if (!socket) return;

    const handleReservationUpdate = ({ reservationId, status }) => {
      console.log('Profile: Reservation update received:', { reservationId, status });
      
      setReservations(prev => 
        prev.map(res => 
          res._id === reservationId ? { ...res, status } : res
        )
      );

      // Show toast notification
      if (status === 'confirmed') {
        toast.success('🎉 Your reservation has been confirmed!');
      } else if (status === 'cancelled') {
        toast.error('❌ Your reservation has been cancelled by the owner');
      }
    };

    socket.on("reservationConfirmedOrCancelled", handleReservationUpdate);
    socket.on("reservationStatusChanged", handleReservationUpdate);

    return () => {
      socket.off("reservationConfirmedOrCancelled", handleReservationUpdate);
      socket.off("reservationStatusChanged", handleReservationUpdate);
    };
  }, [socket]);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || '',
        password: '',
        confirmPassword: ''
      })
      if (user.image) {
        setImagePreview(user.image)
      }
    }
  }, [user])

  const filteredReservations = reservations.filter(reservation => {
    if (activeTab === 'all') return true
    return reservation.status === activeTab
  })

  // Pagination logic
  const indexOfLastReservation = currentPage * reservationsPerPage
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage
  const currentReservations = filteredReservations.slice(indexOfFirstReservation, indexOfLastReservation)
  const totalPages = Math.ceil(filteredReservations.length / reservationsPerPage)

  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  const statusIcons = {
    confirmed: <Check className="h-4 w-4 text-green-500" />,
    pending: <PendingIcon className="h-4 w-4 text-yellow-500" />,
    cancelled: <X className="h-4 w-4 text-red-500" />,
    rejected: <X className="h-4 w-4 text-red-500" />
  }

  const statusColors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800',
    rejected: 'bg-red-100 text-red-800'
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    if (formData.password && formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    try {
      const updatedUser = { ...formData }
      if (!updatedUser.password) {
        delete updatedUser.password
        delete updatedUser.confirmPassword
      }

      const response = await axiosInstance.put('/auth/profile', updatedUser, {
        withCredentials: true
      })

      if (imageFile) {
        const formData = new FormData()
        formData.append('image', imageFile)

        const imageResponse = await axiosInstance.put('/auth/profile/image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          withCredentials: true
        })

        setUser({
          ...response.data,
          image: imageResponse.data.image
        })
        setImagePreview(imageResponse.data.image)
      } else {
        setUser(response.data)
      }

      setIsEditing(false)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
      console.error('Error updating profile:', error)
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || '',
        password: '',
        confirmPassword: ''
      })
      if (user.image) {
        setImagePreview(user.image)
      }
      setImageFile(null)
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await axiosInstance.delete('/auth/account', {
        withCredentials: true
      })
      window.location.href = '/login'
      toast.success('Account deleted successfully')
    } catch (error) {
      toast.error('Failed to delete account')
      console.error('Error deleting account:', error)
    }
  }

  const handleCancelReservation = async () => {
    try {
      await axiosInstance.delete(`/auth/reservation/${reservationToCancel._id}/cancel`, {
        withCredentials: true
      })
      
      setReservations(reservations.map(res => 
        res._id === reservationToCancel._id ? { ...res, status: 'cancelled' } : res
      ))
      
      toast.success('Reservation cancelled successfully')
      setReservationToCancel(null)
    } catch (error) {
      toast.error('Failed to cancel reservation')
      console.error('Error cancelling reservation:', error)
    }
  }

  const buildReservationQRValue = (reservation) => {
    const payload = {
      reservationId: reservation._id,
      stadium: reservation.stadium?.name || 'Stadium',
      address: reservation.stadium?.address || '',
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      status: reservation.status,
      numPlayers: reservation.numPlayers || null
    }
    return JSON.stringify(payload)
  }

  if (loading) return <LoaderKora />

  return (
    <div className="min-h-screen bg-gray-50 pt-20 sm:pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Profile Section - Left Column */}
          <div className="w-full lg:w-1/3">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              {/* Action Buttons - Mobile optimized */}
              <div className="flex justify-end gap-2 p-4 sm:p-6 pb-0">
                {!isEditing ? (
                  <>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="flex items-center justify-center w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full sm:rounded-lg hover:bg-gray-100 text-emerald-600 transition-colors"
                      title="Edit profile"
                    >
                      <Edit className="h-5 w-5" />
                      <span className="hidden sm:ml-2 sm:inline text-sm">Edit</span>
                    </button>
                    <button 
                      onClick={() => setShowDeleteConfirm(true)}
                      className="flex items-center justify-center w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full sm:rounded-lg hover:bg-gray-100 text-red-600 transition-colors"
                      title="Delete account"
                    >
                      <Trash2 className="h-5 w-5" />
                      <span className="hidden sm:ml-2 sm:inline text-sm">Delete</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={handleSaveProfile}
                      className="flex items-center justify-center w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full sm:rounded-lg hover:bg-emerald-100 text-emerald-600 transition-colors"
                      title="Save changes"
                    >
                      <Save className="h-5 w-5" />
                      <span className="hidden sm:ml-2 sm:inline text-sm">Save</span>
                    </button>
                    <button 
                      onClick={handleCancelEdit}
                      className="flex items-center justify-center w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full sm:rounded-lg hover:bg-red-100 text-red-600 transition-colors"
                      title="Cancel editing"
                    >
                    <X className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-1" />
<span className="hidden sm:inline text-xs">Cancel</span>
                    </button>
                  </>
                )}
              </div>

              <div className="p-4 sm:p-6 pt-0">
                <div className="flex flex-col items-center sm:items-start gap-4 sm:gap-6">
                  {/* Profile Image */}
                  <div className="relative">
                    {imagePreview ? (
                      <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-gray-200 overflow-hidden ring-4 ring-white shadow-lg">
                        <img 
                          src={imagePreview} 
                          alt="Profile" 
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 flex items-center justify-center text-white text-xl sm:text-2xl font-bold ring-4 ring-white shadow-lg">
                        {user?.fullName?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {isEditing && (
                      <label className="absolute -bottom-1 -right-1 bg-emerald-500 hover:bg-emerald-600 p-2 rounded-full shadow-lg cursor-pointer transition-colors">
                        <Camera className="h-4 w-4 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* Profile Info */}
                  <div className="flex-1 w-full">
                    {isEditing ? (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                            placeholder="Enter your full name"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                            placeholder="Enter your email"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                            placeholder="Enter your phone number"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                            placeholder="Enter your city"
                          />
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                            <input
                              type="password"
                              name="password"
                              value={formData.password}
                              onChange={handleInputChange}
                              placeholder="Leave blank to keep current"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                            />
                          </div>
                          
                          {formData.password && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                              <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleInputChange}
                                placeholder="Confirm your new password"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center sm:text-left">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{user?.fullName}</h1>
                        <p className="text-gray-600 mb-4 capitalize">{user?.role}</p>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-center sm:justify-start text-gray-600">
                            <Mail className="h-4 w-4 mr-3 text-emerald-500 flex-shrink-0" />
                            <span className="text-sm break-all">{user?.email}</span>
                          </div>
                          {user?.phone && (
                            <div className="flex items-center justify-center sm:justify-start text-gray-600">
                              <Phone className="h-4 w-4 mr-3 text-emerald-500 flex-shrink-0" />
                              <span className="text-sm">{user?.phone}</span>
                            </div>
                          )}
                          {user?.city && (
                            <div className="flex items-center justify-center sm:justify-start text-gray-600">
                              <MapPin className="h-4 w-4 mr-3 text-emerald-500 flex-shrink-0" />
                              <span className="text-sm">{user?.city}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Reservations Section - Right Column */}
          <div className="w-full lg:w-2/3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">My Reservations</h2>
                  
                  {/* Tab Navigation - Mobile optimized */}
                  <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg">
                    {['all', 'confirmed', 'pending', 'cancelled', 'rejected'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab)
                          setCurrentPage(1)
                        }}
                        className={`px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-md transition-colors whitespace-nowrap ${
                          activeTab === tab 
                            ? 'bg-emerald-500 text-white' 
                            : 'text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredReservations.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <div className="mx-auto h-16 w-16 sm:h-24 sm:w-24 text-gray-400 mb-4">
                      <Calendar className="w-full h-full" />
                    </div>
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No reservations found</h3>
                    <p className="text-sm text-gray-500 px-4">
                      {activeTab === 'all' 
                        ? "You haven't made any reservations yet." 
                        : `You don't have any ${activeTab} reservations.`}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {currentReservations.map((reservation) => (
                        <motion.div
                          key={reservation._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative"
                        >
                          {reservation.status === 'pending' && (
                            <button
                              onClick={() => setReservationToCancel(reservation)}
                              className="absolute top-3 right-3 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                              title="Cancel reservation"
                            >
                              <X className="h-4 w-4 sm:h-5 sm:w-5" />
                            </button>
                          )}
                          
                          <div className="flex flex-col gap-3">
                            <div className="flex items-start justify-between pr-8">
                              <h3 className="font-medium text-gray-900 text-sm sm:text-base">
                                {reservation.stadium?.name || 'Stadium'}
                              </h3>
                              <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${statusColors[reservation.status]}`}>
                                {reservation.status}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-gray-600">
                              <div className="flex items-center">
                                <MapPin className="h-4 w-4 mr-2 text-emerald-500 flex-shrink-0" />
                                <span className="truncate">{reservation.stadium?.address || 'Address not specified'}</span>
                              </div>
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 mr-2 text-emerald-500 flex-shrink-0" />
                                <span>{new Date(reservation.date).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-2 text-emerald-500 flex-shrink-0" />
                                <span>{reservation.timeSlot}</span>
                              </div>
                              {reservation.numPlayers && (
                                <div className="flex items-center">
                                  <User className="h-4 w-4 mr-2 text-emerald-500 flex-shrink-0" />
                                  <span>{reservation.numPlayers} players</span>
                                </div>
                              )}
                            </div>

                            <div className="pt-2 flex items-center justify-center sm:justify-start">
                              <div className="bg-white p-2 rounded-md border border-gray-100">
                                <QRCode value={buildReservationQRValue(reservation)} size={74} />
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                              <div className="text-sm sm:text-base font-semibold text-gray-900">
                                {reservation.stadium?.pricePerHour ? `${reservation.stadium.pricePerHour} DH/h` : 'Price not set'}
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setReservationForQR(reservation)}
                                  className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                >
                                  QR
                                </button>
                                {statusIcons[reservation.status]}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Pagination - Mobile optimized */}
                    {filteredReservations.length > reservationsPerPage && (
                      <div className="flex justify-center mt-6">
                        <nav className="flex items-center space-x-1">
                          <button
                            onClick={() => paginate(currentPage > 1 ? currentPage - 1 : 1)}
                            disabled={currentPage === 1}
                            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          
                          <div className="flex space-x-1">
                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                              let pageNumber
                              if (totalPages <= 5) {
                                pageNumber = i + 1
                              } else if (currentPage <= 3) {
                                pageNumber = i + 1
                              } else if (currentPage >= totalPages - 2) {
                                pageNumber = totalPages - 4 + i
                              } else {
                                pageNumber = currentPage - 2 + i
                              }
                              
                              return (
                                <button
                                  key={pageNumber}
                                  onClick={() => paginate(pageNumber)}
                                  className={`px-3 py-2 text-sm font-medium border ${
                                    currentPage === pageNumber
                                      ? 'bg-emerald-500 text-white border-emerald-500'
                                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  {pageNumber}
                                </button>
                              )
                            })}
                          </div>
                          
                          <button
                            onClick={() => paginate(currentPage < totalPages ? currentPage + 1 : totalPages)}
                            disabled={currentPage === totalPages}
                            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </nav>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Delete Account Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full mx-4"
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-medium text-gray-900">Delete Account</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to delete your account? This action cannot be undone.
                    </p>
                  </div>
                  <div className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Cancel Reservation Confirmation Modal */}
        {reservationToCancel && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full mx-4"
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-medium text-gray-900">Cancel Reservation</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to cancel your reservation at {reservationToCancel.stadium?.name}?
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      <strong>Date:</strong> {new Date(reservationToCancel.date).toLocaleDateString()}<br />
                      <strong>Time:</strong> {reservationToCancel.timeSlot}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setReservationToCancel(null)}
                      className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      No, keep it
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelReservation}
                      className="w-full sm:w-auto px-4 py-2 bg-yellow-600 text-white rounded-md text-sm font-medium hover:bg-yellow-700 transition-colors"
                    >
                      Yes, cancel
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {reservationForQR && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full mx-4"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Reservation QR</h3>
                  <p className="text-xs text-gray-500 mt-1">{reservationForQR.stadium?.name || 'Stadium'}</p>
                </div>
                <button
                  onClick={() => setReservationForQR(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex justify-center p-4 bg-white rounded-lg border border-gray-100">
                <QRCode value={buildReservationQRValue(reservationForQR)} size={180} />
              </div>

              <div className="mt-4 text-xs text-gray-600 space-y-1">
                <p><strong>Date:</strong> {new Date(reservationForQR.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {reservationForQR.timeSlot}</p>
                <p><strong>Status:</strong> {reservationForQR.status}</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
