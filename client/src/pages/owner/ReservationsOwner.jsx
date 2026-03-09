import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, User, Check, X, AlertCircle, MapPin, Users, ChevronDown, Loader, ChevronLeft, ChevronRight, ChevronUp, ChevronDown as ChevronDownIcon, Calendar as CalendarIcon, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { io } from "socket.io-client";
import { axiosInstance } from '../../lib/axios';
import { useSocket } from '../../context/socket.context';
import * as XLSX from 'xlsx';

const statusConfig = {
  pending: {
    title: 'En Attente',
    icon: <AlertCircle className="w-4 h-4" />,
    color: 'bg-amber-500',
    textColor: 'text-white',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    actionButtons: true
  },
  confirmed: {
    title: 'Confirmé',
    icon: <Check className="w-4 h-4" />,
    color: 'bg-emerald-500',
    textColor: 'text-white',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    actionButtons: false
  },
  cancelled: {
    title: 'Annulé',
    icon: <X className="w-4 h-4" />,
    color: 'bg-gray-500',
    textColor: 'text-white',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    actionButtons: false
  },
  rejected: {
    title: 'Rejeté',
    icon: <X className="w-4 h-4" />,
    color: 'bg-red-500',
    textColor: 'text-white',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    actionButtons: false
  }
};

const statusBadgeStyles = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-gray-100 text-gray-800',
  rejected: 'bg-red-100 text-red-800'
};

const ReservationsOwner = () => {
  const socket = useSocket();
  const { stadiumId } = useParams();
  const [reservations, setReservations] = useState([]);
  const [stadium, setStadium] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
  const [isAutoReserveEnabled, setIsAutoReserveEnabled] = useState(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const exportToExcel = () => {
    // Prepare data for Excel export
    const data = filteredReservations.map(reservation => {
      const userDisplay = getUserDisplay(reservation);
      return {
        'Client': userDisplay.name,
        'Email/Téléphone': userDisplay.email,
        'Date': new Date(reservation.date).toLocaleDateString('fr-FR'),
        'Créneau Horaire': reservation.timeSlot,
        'Nombre de Joueurs': reservation.numPlayers || 'N/A',
        'Statut': statusConfig[reservation.status]?.title,
        'Prix': reservation.price ? `${reservation.price} DH` : 'N/A'
      };
    });

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(data);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Réservations");
    
    // Generate Excel file
    XLSX.writeFile(wb, `reservations_${stadium?.name || 'stadium'}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  useEffect(() => {
    const fetchReservationsAndSettings = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/stadium/owner/stadiums/${stadiumId}/reservations`, {
          withCredentials: true
        });
        setReservations(response.data.reservations);
        setStadium(response.data.stadium);
        
        // Fetch auto-reserve status
        const userResponse = await axiosInstance.get('/auth/check', {
          withCredentials: true
        });
        setIsAutoReserveEnabled(userResponse.data.isReserveAuto || false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Failed to fetch data');
        toast.error('Échec du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchReservationsAndSettings();

    // Socket.io listeners
    socket.on('newReservation', (data) => {
      console.log('Owner: New reservation received:', data);
      if (data.stadiumId === stadiumId) {
        setReservations(prev => [...prev, data.reservation]);
        toast.success("Nouvelle réservation reçue!");
      }
    });

    socket.on('reservationConfirmedOrCancelled', (data) => {
      console.log('Owner: Reservation status changed:', data);
      if (data.stadiumId === stadiumId) {
        setReservations(prev => 
          prev.map(res => 
            res._id === data.reservationId ? { ...res, status: data.status } : res
          )
        );
      }
    });

    return () => {
      socket.off('newReservation');
      socket.off('reservationConfirmedOrCancelled');
    };
  }, [stadiumId]);

  const toggleAutoReserve = async () => {
    try {
      const response = await axiosInstance.post(
        '/owner/change-auto',
        {},
        { withCredentials: true }
      );
      setIsAutoReserveEnabled(response.data.isReserveAuto);
      toast.success(`Réservation automatique ${response.data.isReserveAuto ? 'activée' : 'désactivée'}`);
    } catch (err) {
      console.error('Error toggling auto-reserve:', err);
      toast.error("Échec de l'activation/désactivation de la réservation automatique");
    }
  };

  // Extract all unique time slots from reservations
  const timeSlots = [...new Set(reservations.map(r => r.timeSlot))].sort();

  // Filter reservations
  const filteredReservations = reservations.filter(reservation => {
    // Status filter
    if (activeFilter !== 'all' && reservation.status !== activeFilter) return false;
    
    // Date filter
    if (selectedDate) {
      const reservationDate = new Date(reservation.date);
      const filterDate = new Date(selectedDate);
      
      // Compare dates in local time (adjusting for timezone)
      const reservationDateStr = reservationDate.toLocaleDateString();
      const filterDateStr = filterDate.toLocaleDateString();
      
      if (reservationDateStr !== filterDateStr) {
        return false;
      }
    }
    
    // Time slot filter
    if (selectedTimeSlot && reservation.timeSlot !== selectedTimeSlot) return false;
    
    return true;
  });

  // Pagination calculations
  const totalItems = filteredReservations.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReservations = filteredReservations.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, selectedDate, selectedTimeSlot]);

  const handleStatusChange = async (reservationId, newStatus) => {
    try {
      const response = await axiosInstance.post(
        '/stadium/owner/reply',
        {
          reservationId,
          response: newStatus
        },
        { withCredentials: true }
      );

      // Update local state
      const updatedReservations = reservations.map(r => 
        r._id === reservationId ? { ...r, status: newStatus } : r
      );
      setReservations(updatedReservations);

      toast.success(`Réservation ${newStatus === 'confirmed' ? 'confirmée' : newStatus === 'cancelled' ? 'annulée' : newStatus === 'rejected' ? 'rejetée' : newStatus}`);
    } catch (err) {
      console.error('Error updating status:', err);
      toast.error('Échec de la mise à jour du statut de la réservation');
    }
  };

  const handleTodayClick = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    setSelectedDate(today);
    setSelectedTimeSlot('');
    setActiveFilter('all');
  };

  const handleClearFilters = () => {
    setSelectedDate(null);
    setSelectedTimeSlot('');
    setActiveFilter('all');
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
        name: reservation.fullName || 'Utilisateur Invité',
        email: reservation.telephone ? `Tél: ${reservation.telephone}` : 'Aucune info de contact',
        initial: 'G'
      };
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(1, currentPage - 2);
      let end = Math.min(totalPages, start + maxVisiblePages - 1);
      
      if (end - start < maxVisiblePages - 1) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader className="animate-spin h-8 w-8 text-indigo-600" />
          <p className="text-gray-600">Chargement des réservations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-md overflow-hidden p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 bg-red-100 p-2 rounded-full">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Erreur lors du chargement des données</h3>
              <p className="mt-1 text-sm text-gray-600">{error}</p>
              <div className="mt-4">
                <button
                  onClick={() => window.location.reload()}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Réessayer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mb-16">
      {/* Collapse/Expand Button */}
      <button
        onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
        className="fixed top-20 right-4 z-50 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
      >
        {isHeaderCollapsed ? <ChevronDownIcon className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
      </button>

      {/* Header */}
      {!isHeaderCollapsed && (
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Gestion des Réservations</h1>
                <div className="mt-2 flex items-center text-sm text-gray-600">
                  <MapPin className="flex-shrink-0 h-4 w-4 text-indigo-500 mr-1.5" />
                  <span className="font-medium">{stadium?.name}</span>
                  <span className="mx-1">•</span>
                  <span>{stadium?.address}, {stadium?.city}</span>
                </div>
              </div>
              <div className="mt-4 md:mt-0 flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-1.5">
                  <Users className="h-5 w-5 text-gray-500" />
                  <span className="text-sm font-medium">
                    {reservations.length} réservation{reservations.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${isHeaderCollapsed ? 'pt-6' : 'py-8'}`}>
        {/* Filters Section */}
        <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col gap-4">
            {/* Auto-Reserve Toggle - Top Row */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full ${isAutoReserveEnabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm font-medium text-gray-700">
                  Réservation Automatique: {isAutoReserveEnabled ? 'ACTIVÉE' : 'DÉSACTIVÉE'}
                </span>
              </div>
              <button
                onClick={toggleAutoReserve}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  isAutoReserveEnabled 
                    ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {isAutoReserveEnabled ? 'Désactiver' : 'Activer'}
              </button>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Status Filters */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setActiveFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
                    >
                      Tout
                    </button>
                    {Object.entries(statusConfig).map(([status, config]) => (
                      <button
                        key={status}
                        onClick={() => setActiveFilter(status)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center ${activeFilter === status ? config.color + ' text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
                      >
                        {config.icon}
                        <span className="ml-1">
                          {config.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <DatePicker
                        selected={selectedDate}
                        onChange={(date) => setSelectedDate(date)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholderText="Sélectionner une date"
                      />
                      <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                    <button
                      onClick={handleTodayClick}
                      className="px-3 py-2 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition-colors"
                    >
                      Aujourd'hui
                    </button>
                  </div>
                </div>
                
                {/* Time Slot Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Créneau Horaire</label>
                  <div className="relative">
                    <select
                      value={selectedTimeSlot}
                      onChange={(e) => setSelectedTimeSlot(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                    >
                      <option value="">Tous les créneaux</option>
                      {timeSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>
              
              {/* Clear Filters Button */}
              {(selectedDate || selectedTimeSlot || activeFilter !== 'all') && (
                <button
                  onClick={handleClearFilters}
                  className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Effacer les filtres
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Count and Export Button */}
        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage {startIndex + 1}-{Math.min(endIndex, totalItems)} de {totalItems} réservations
          </div>
          <div className="flex items-center space-x-4">
            {selectedDate && (
              <div className="text-sm font-medium text-gray-700">
                {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            )}
            <button
              onClick={exportToExcel}
              className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              <FileText className="h-4 w-4" />
             {/*  <span>Exporter Excel</span> */}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white shadow-sm rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date et Heure
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joueurs
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentReservations.map((reservation) => {
                  const userDisplay = getUserDisplay(reservation);
                  return (
                    <tr key={reservation._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-medium">
                            {userDisplay.initial}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {userDisplay.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {userDisplay.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(reservation.date).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="text-sm text-gray-500">
                          {reservation.timeSlot}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {reservation.numPlayers || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeStyles[reservation.status]}`}>
                          {statusConfig[reservation.status]?.title}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {reservation.status === 'pending' && (
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleStatusChange(reservation._id, 'confirmed')}
                              className="text-emerald-600 hover:text-emerald-900"
                            >
                              Confirmer
                            </button>
                            <button
                              onClick={() => handleStatusChange(reservation._id, 'rejected')}
                              className="text-red-600 hover:text-red-900"
                            >
                              Rejeter
                            </button>
                          </div>
                        )}
                        {reservation.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusChange(reservation._id, 'cancelled')}
                            className="text-gray-600 hover:text-gray-900"
                          >
                            Annuler
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Affichage <span className="font-medium">{startIndex + 1}</span> à{' '}
                    <span className="font-medium">{Math.min(endIndex, totalItems)}</span> de{' '}
                    <span className="font-medium">{totalItems}</span> résultats
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Précédent</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    {getPageNumbers().map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          page === currentPage
                            ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="sr-only">Suivant</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

        {filteredReservations.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mx-auto h-24 w-24 text-gray-400">
              <Calendar className="h-full w-full opacity-50" />
            </div>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Aucune réservation trouvée</h3>
            <p className="mt-1 text-sm text-gray-500">
              {activeFilter === 'all' 
                ? "Aucune réservation ne correspond à vos filtres."
                : `Aucune réservation ${statusConfig[activeFilter]?.title.toLowerCase()} ne correspond à vos filtres.`}
            </p>
            {(selectedDate || selectedTimeSlot || activeFilter !== 'all') && (
              <button
                onClick={handleClearFilters}
                className="mt-4 px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition-colors"
              >
                Effacer tous les filtres
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default ReservationsOwner;