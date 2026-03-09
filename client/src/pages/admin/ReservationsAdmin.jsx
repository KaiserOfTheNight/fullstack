import React, { useState, useEffect } from 'react';
import { axiosInstance } from '../../lib/axios';
import { useSocket } from '../../context/socket.context';
import { Calendar, Clock, MapPin, User, Check, X, AlertCircle, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const ReservationsAdmin = () => {
  const socket = useSocket();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchAllReservations();
  }, []);

  // Socket event handling for real-time updates
  useEffect(() => {
    if (!socket) return;

    const handleReservationUpdate = ({ reservationId, status }) => {
      console.log('Admin: Reservation status changed:', { reservationId, status });
      
      setReservations(prev => 
        prev.map(res => 
          res._id === reservationId ? { ...res, status } : res
        )
      );

      // Show toast notification
      if (status === 'confirmed') {
        toast.success('✅ Reservation confirmed successfully');
      } else if (status === 'cancelled') {
        toast.error('❌ Reservation cancelled');
      }
    };

    socket.on("reservationConfirmedOrCancelled", handleReservationUpdate);
    socket.on("reservationStatusChanged", handleReservationUpdate);

    return () => {
      socket.off("reservationConfirmedOrCancelled", handleReservationUpdate);
      socket.off("reservationStatusChanged", handleReservationUpdate);
    };
  }, [socket]);

  const fetchAllReservations = async () => {
    try {
      setLoading(true);
      // This endpoint would need to be created on the server
      const response = await axiosInstance.get('/admin/reservations/all', {
        withCredentials: true
      });
      setReservations(response.data);
    } catch (error) {
      console.error('Error fetching reservations:', error);
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reservationId, newStatus) => {
    try {
      const response = await axiosInstance.post(
        '/stadium/admin/reply',
        {
          reservationId,
          response: newStatus
        },
        { withCredentials: true }
      );

      // Update local state
      setReservations(prev => 
        prev.map(r => 
          r._id === reservationId ? { ...r, status: newStatus } : r
        )
      );

      toast.success(`Reservation ${newStatus}`);
    } catch (err) {
      console.error('Error updating status:', err);
      toast.error('Failed to update reservation status');
    }
  };

  const getUserDisplay = (reservation) => {
    if (reservation.user) {
      return {
        name: reservation.user.fullName,
        email: reservation.user.email,
        initial: reservation.user.fullName?.charAt(0) || 'U'
      };
    } else {
      return {
        name: reservation.fullName || 'Guest User',
        email: reservation.telephone ? `Tel: ${reservation.telephone}` : 'No contact info',
        initial: 'G'
      };
    }
  };

  const statusColors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800',
    rejected: 'bg-red-100 text-red-800'
  };

  const statusIcons = {
    confirmed: <Check className="w-4 h-4" />,
    pending: <Clock className="w-4 h-4" />,
    cancelled: <X className="w-4 h-4" />,
    rejected: <X className="w-4 h-4" />
  };

  // Filter reservations
  const filteredReservations = reservations.filter(reservation => {
    // Status filter
    if (activeFilter !== 'all' && reservation.status !== activeFilter) return false;
    
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        reservation.stadium?.name?.toLowerCase().includes(searchLower) ||
        reservation.stadium?.address?.toLowerCase().includes(searchLower) ||
        getUserDisplay(reservation).name.toLowerCase().includes(searchLower) ||
        getUserDisplay(reservation).email.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }
    
    // Date filter
    if (selectedDate) {
      const reservationDate = new Date(reservation.date);
      const filterDate = new Date(selectedDate);
      
      const reservationDateStr = reservationDate.toLocaleDateString();
      const filterDateStr = filterDate.toLocaleDateString();
      
      if (reservationDateStr !== filterDateStr) {
        return false;
      }
    }
    
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600">Loading reservations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Admin Reservations</h1>
          <p className="text-gray-600 mt-2">Manage all reservations across all stadiums</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search reservations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              {['all', 'pending', 'confirmed', 'cancelled', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => setActiveFilter(status)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeFilter === status
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            {/* Date Filter */}
            <div>
              <input
                type="date"
                value={selectedDate ? selectedDate.toISOString().split('T')[0] : ''}
                onChange={(e) => setSelectedDate(e.target.value ? new Date(e.target.value) : null)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Reservations List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {filteredReservations.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reservations found</h3>
              <p className="text-gray-500">
                {activeFilter === 'all' 
                  ? "No reservations match your search criteria." 
                  : `No ${activeFilter} reservations found.`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredReservations.map((reservation) => {
                const userDisplay = getUserDisplay(reservation);
                
                return (
                  <motion.div
                    key={reservation._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-gray-900">
                            {reservation.stadium?.name || 'Unknown Stadium'}
                          </h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusColors[reservation.status]}`}>
                            {statusIcons[reservation.status]}
                            {reservation.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span>{userDisplay.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span>{reservation.stadium?.address || 'No address'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>{new Date(reservation.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span>{reservation.timeSlot}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {reservation.status === 'pending' && (
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleStatusChange(reservation._id, 'confirmed')}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => handleStatusChange(reservation._id, 'cancelled')}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{reservations.length}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {reservations.filter(r => r.status === 'pending').length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {reservations.filter(r => r.status === 'confirmed').length}
              </div>
              <div className="text-sm text-gray-600">Confirmed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {reservations.filter(r => r.status === 'cancelled').length}
              </div>
              <div className="text-sm text-gray-600">Cancelled</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {reservations.filter(r => r.status === 'rejected').length}
              </div>
              <div className="text-sm text-gray-600">Rejected</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationsAdmin; 