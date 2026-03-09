import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parseISO, isToday, isPast, isWeekend } from 'date-fns';
import { fr } from 'date-fns/locale'; // Add this import for French locale
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { useSocket } from '../../context/socket.context';
import { axiosInstance } from '../../lib/axios';

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || '3cec2dcb8ea7122e696357d425982485';

const ReservationPage = () => {
  const socket = useSocket();
  const { user } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  // hello
  
  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', 
    '13:00', '14:00', '15:00', '16:00',
    '17:00', '18:00', '19:00', '20:00',
    '21:00', '22:00', '23:00'
  ];
  
  const [stadium, setStadium] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [reservedSlots, setReservedSlots] = useState({});
  const [numPlayers, setNumPlayers] = useState(10);
  const [currentStep, setCurrentStep] = useState(1);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [showWeatherDetails, setShowWeatherDetails] = useState(false);
  const [myReservations, setMyReservations] = useState([]);
  const [pendingReservations, setPendingReservations] = useState([]);
  const [guestInfo, setGuestInfo] = useState({
    fullName: '',
    telephone: ''
  });
  const processedSessionIdsRef = useRef(new Set());

  // Socket event handlers remain the same...
  useEffect(() => {
    if (!socket) return;

    const handleAutoReserveChange = ({ ownerId, isReserveAuto }) => {
      if (stadium?.owner?._id === ownerId) {
        setStadium(prev => ({
          ...prev,
          isReserveAuto
        }));
        toast.info(`Ce stade ${isReserveAuto ? 'accepte automatiquement' : 'nécessite une approbation manuelle pour'} les réservations`);
      }
    };

    const handleReservationUpdate = ({ reservationId, status, date, timeSlot, stadiumId, userId }) => {
      console.log('Mise à jour de réservation reçue:', { reservationId, status, date, timeSlot, stadiumId, userId });
      
      if (stadiumId !== id) {
        console.log('ID de stade non correspondant, mise à jour ignorée');
        return;
      }

      // Display notification ONLY if userId is provided and matches current user
      if (user && userId && userId === user._id) {
        if (status === 'confirmed') {
          toast.success('🎉 Votre réservation a été confirmée !');
        } else if (status === 'cancelled') {
          toast.error('❌ Votre réservation a été annulée par le propriétaire');
        } else if (status === 'rejected') {
          toast.error('❌ Votre réservation a été rejetée');
        }
      }

      // Only process status updates if it's for current user OR general update (no userId)
      if (user && userId && userId !== user._id) {
        console.log('ID utilisateur non correspondant, mise à jour d\'état ignorée');
        return;
      }

      // Update myReservations state
      setMyReservations(prev => 
        prev.map(res => 
          res._id === reservationId ? { ...res, status } : res
        )
      );

      // Remove from pending if status changed from "pending"
      if (status === 'confirmed' || status === 'cancelled' || status === 'rejected') {
        setPendingReservations(prev => 
          prev.filter(res => res._id !== reservationId)
        );
      }
      
      // Update reservedSlots state for real-time UI updates
      setReservedSlots(prev => {
        const updated = {...prev};
        if (updated[date]) {
          // Update specific reservation in myReservations
          updated[date] = {
            ...updated[date],
            myReservations: updated[date].myReservations.map(res => 
              res._id === reservationId ? { ...res, status } : res
            )
          };

          // If confirmed and we have stadium data, check if slot should be marked as full
          if (status === 'confirmed' && stadium) {
            const confirmedCount = updated[date].myReservations.filter(
              r => r.timeSlot === timeSlot && r.status === 'confirmed'
            ).length;
            
            if (confirmedCount >= stadium.numTer) {
              updated[date] = {
                ...updated[date],
                fullyBookedSlots: [...new Set([...updated[date].fullyBookedSlots, timeSlot])]
              };
            }
          }

          // If cancelled/rejected, remove from full slots if necessary
          if ((status === 'cancelled' || status === 'rejected') && stadium) {
            const confirmedCount = updated[date].myReservations.filter(
              r => r.timeSlot === timeSlot && r.status === 'confirmed'
            ).length;
            
            if (confirmedCount < stadium.numTer) {
              updated[date] = {
                ...updated[date],
                fullyBookedSlots: updated[date].fullyBookedSlots.filter(slot => slot !== timeSlot)
              };
            }
          }
        }
        return updated;
      });
    };

    socket.on("autoReserveChanged", handleAutoReserveChange);
    socket.on("reservationConfirmedOrCancelled", handleReservationUpdate);
    socket.on("reservationStatusChanged", handleReservationUpdate);

    return () => {
      socket.off("autoReserveChanged", handleAutoReserveChange);
      socket.off("reservationConfirmedOrCancelled", handleReservationUpdate);
      socket.off("reservationStatusChanged", handleReservationUpdate);
    };
  }, [socket, id, stadium, user]);

  // Fetch stadium data
  useEffect(() => {
    const fetchStadium = async () => {
      try {
        const response = await axiosInstance.get(`/stadium/${id}`, {
          withCredentials: true
        });
        setStadium(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération du stade:', error);
        toast.error('Échec du chargement des détails du stade');
        navigate('/stadiums');
      } finally {
        setLoading(false);
      }
    };

    fetchStadium();
  }, [id, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const sessionId = params.get('session_id');

    const clearPaymentQuery = () => {
      navigate(`/reserve/${id}`, { replace: true });
    };

    const verifyPaidSession = async () => {
      if (!sessionId || processedSessionIdsRef.current.has(sessionId)) return;
      try {
        processedSessionIdsRef.current.add(sessionId);
        setIsVerifyingPayment(true);
        const { data } = await axiosInstance.post('/stadium/payment/verify-session', { sessionId }, { withCredentials: true });

        if (data?.alreadyProcessed) {
          toast.success('Payment already verified. Reservation confirmed.');
        } else {
          toast.success('Payment success. Reservation confirmed.');
        }

        setCurrentStep(2);
        setSelectedTime(null);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Payment verification failed');
      } finally {
        setIsVerifyingPayment(false);
        clearPaymentQuery();
      }
    };

    if (paymentStatus === 'success' && sessionId) {
      verifyPaidSession();
    } else if (paymentStatus === 'cancel') {
      toast.error('Payment cancelled');
      clearPaymentQuery();
    }
  }, [id, navigate]);

  // Fetch user reservations
  useEffect(() => {
    if (user) {
      const fetchMyReservations = async () => {
        try {
          const response = await axiosInstance.get('/auth/reservations/all', {
            withCredentials: true
          });
          setMyReservations(response.data);
          setPendingReservations(response.data.filter(res => res.status === 'pending'));
        } catch (error) {
          console.error('Erreur lors de la récupération des réservations utilisateur:', error);
        }
      };

      fetchMyReservations();
    }
  }, [user]);

  // Fetch reserved slots for a date
  const fetchReservedSlots = async (date) => {
    try {
      setLoadingSlots(true);
      const response = await axiosInstance.get(`/stadium/getReservedSlots/${id}`);
      
      const dateData = response.data.calendar[date] || [];
      const fullyBookedSlots = dateData
        .filter(slot => slot.availableTerrains === 0)
        .map(slot => slot.timeSlot);

      setReservedSlots(prev => ({
        ...prev,
        [date]: {
          fullyBookedSlots,
          myReservations: myReservations.filter(
            res => res.stadium._id === id && res.date === date
          )
        }
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des créneaux réservés:', error);
      toast.error('Échec du chargement des données de réservation');
      setReservedSlots(prev => ({
        ...prev,
        [date]: {
          fullyBookedSlots: [],
          myReservations: []
        }
      }));
    } finally {
      setLoadingSlots(false);
    }
  };

  const resolveWeatherForDate = (forecastList, date) => {
    const dayEntries = (forecastList || []).filter(entry => entry.dt_txt?.startsWith(date));
    if (!dayEntries.length) return null;

    const pick = dayEntries.reduce((closest, current) => {
      const currentHour = new Date(current.dt * 1000).getHours();
      const closestHour = new Date(closest.dt * 1000).getHours();
      return Math.abs(currentHour - 12) < Math.abs(closestHour - 12) ? current : closest;
    }, dayEntries[0]);

    const temps = dayEntries.map(entry => entry.main?.temp).filter(t => Number.isFinite(t));
    const minTemp = temps.length ? Math.min(...temps) : pick.main?.temp_min;
    const maxTemp = temps.length ? Math.max(...temps) : pick.main?.temp_max;

    return {
      icon: pick.weather?.[0]?.icon,
      description: pick.weather?.[0]?.description || 'No description',
      temp: pick.main?.temp,
      minTemp,
      maxTemp,
      humidity: pick.main?.humidity,
      wind: pick.wind?.speed,
      pop: Math.round((pick.pop || 0) * 100),
    };
  };

  useEffect(() => {
    const fetchWeatherForSelectedDate = async () => {
      if (!selectedDate || !stadium || !OPENWEATHER_API_KEY) return;

      try {
        setWeatherLoading(true);
        setWeatherError('');
        setWeatherData(null);

        const hasCoords = Number.isFinite(Number(stadium.latitude)) && Number.isFinite(Number(stadium.longitude));
        const query = hasCoords
          ? `lat=${stadium.latitude}&lon=${stadium.longitude}`
          : `q=${encodeURIComponent(stadium.city || '')}`;

        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?${query}&units=metric&appid=${OPENWEATHER_API_KEY}`
        );

        if (!response.ok) {
          throw new Error('Weather API request failed');
        }

        const forecast = await response.json();
        const dailyWeather = resolveWeatherForDate(forecast.list, selectedDate);

        if (!dailyWeather) {
          setWeatherError('Weather forecast is only available for the next 5 days.');
          return;
        }

        setWeatherData(dailyWeather);
      } catch (err) {
        setWeatherError('Unable to load weather for this date.');
      } finally {
        setWeatherLoading(false);
      }
    };

    fetchWeatherForSelectedDate();
  }, [selectedDate, stadium]);

  // Date selection handler
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setCurrentStep(2);
    setShowWeatherDetails(false);
    fetchReservedSlots(date);
  };

  // Time slot selection handler
  const handleTimeSelect = (time) => {
    const dateReservations = reservedSlots[selectedDate] || { 
      fullyBookedSlots: [], 
      myReservations: [] 
    };
    
    if (dateReservations.fullyBookedSlots.includes(time)) {
      return toast.error('Ce créneau horaire est complet');
    }

    if (pendingReservations.some(
      res => res.date === selectedDate && 
             res.timeSlot === time && 
             res.stadium._id === id
    )) {
      return toast.error('Vous avez déjà une réservation en attente pour ce créneau horaire');
    }

    setSelectedTime(time);
    setCurrentStep(user ? 3 : 4);
  };

  // Guest info change handler with phone validation
  const handleGuestInfoChange = (e) => {
    const { name, value } = e.target;
    setGuestInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Moroccan phone validation
  const validateMoroccanPhone = (phone) => {
    const moroccanPhoneRegex = /^(0[67][0-9]{8}|\+212[67][0-9]{8})$/;
    return moroccanPhoneRegex.test(phone);
  };

  // Reservation submission handler
  const handleReservation = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (!user) {
        if (!guestInfo.fullName || !guestInfo.telephone) {
          toast.error('Veuillez remplir tous les champs obligatoires');
          setIsSubmitting(false);
          return;
        }

        if (!validateMoroccanPhone(guestInfo.telephone)) {
          toast.error('Veuillez entrer un numero de telephone marocain valide (ex: 0678123456 ou +212678123456)');
          setIsSubmitting(false);
          return;
        }
      }

      const payload = {
        stadiumId: id,
        date: selectedDate,
        timeSlot: selectedTime,
        numPlayers: numPlayers,
        ...(user ? {} : { fullName: guestInfo.fullName, telephone: guestInfo.telephone })
      };

      const { data } = await axiosInstance.post('/stadium/payment/create-session', payload, {
        withCredentials: true
      });

      if (!data?.url) {
        toast.error('Failed to initialize payment session');
        setIsSubmitting(false);
        return;
      }

      window.location.href = data.url;
    } catch (error) {
      console.error('Erreur lors de la reservation:', error);
      toast.error(error.response?.data?.message || 'Echec de la reservation');
    } finally {
      setIsSubmitting(false);
    }
  };
  // Generate calendar days
  const generateCalendarDays = () => {
    const days = [];
    const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    
    const startDay = startDate.getDay();
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }

    for (let d = 1; d <= endDate.getDate(); d++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
      const dateStr = format(date, 'yyyy-MM-dd');
      const isDisabled = isPast(date) && !isToday(date);
      const isSelected = selectedDate === dateStr;
      const isWeekendDay = isWeekend(date);
      
      days.push(
        <button
          key={dateStr}
          onClick={() => !isDisabled && handleDateSelect(dateStr)}
          disabled={isDisabled}
          className={`h-10 w-10 rounded-full transition-colors flex items-center justify-center text-sm ${
            isSelected
              ? 'bg-green-600 text-white'
              : isDisabled
                ? 'text-gray-300'
                : isWeekendDay
                  ? 'text-yellow-600'
                  : 'text-gray-700 hover:bg-green-50'
          } ${
            isToday(date) && !isSelected ? 'border border-green-500' : ''
          }`}
        >
          {d}
        </button>
      );
    }
    
    return days;
  };

  // Navigate between months
  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  // Render time slots
  const renderTimeSlots = () => {
    if (loadingSlots) {
      return (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-green-500"></div>
        </div>
      );
    }

    const dateReservations = reservedSlots[selectedDate] || { 
      fullyBookedSlots: [], 
      myReservations: [] 
    };

    return (
      <div className="grid grid-cols-3 gap-2">
        {timeSlots.map(slot => {
          const isFullyBooked = dateReservations.fullyBookedSlots.includes(slot);
          const myReservation = dateReservations.myReservations.find(
            res => res.timeSlot === slot
          );
          const isConfirmedByMe = myReservation?.status === 'confirmed';
          const isPendingByMe = myReservation?.status === 'pending';
          const hasPending = pendingReservations.some(
            res => res.date === selectedDate && 
                   res.timeSlot === slot && 
                   res.stadium._id === id
          );

          let buttonClass = 'py-2 rounded-md text-sm flex items-center justify-center transition-all duration-200 ';
          let buttonText = slot;
          let disabled = false;

          if (isConfirmedByMe) {
            buttonClass += 'bg-green-100 text-green-800 border-2 border-green-300';
            buttonText = `${slot} ✓`;
            disabled = true;
          } else if (isFullyBooked) {
            buttonClass += 'bg-gray-200 text-gray-500 cursor-not-allowed';
            buttonText = `${slot} (Complet)`;
            disabled = true;
          } else if (isPendingByMe || hasPending) {
            buttonClass += 'bg-yellow-100 text-yellow-800 border-2 border-yellow-300 animate-pulse';
            buttonText = `${slot} ⌛`;
            disabled = true;
          } else {
            buttonClass += selectedTime === slot 
              ? 'bg-green-600 text-white' 
              : 'bg-gray-50 hover:bg-green-50 text-gray-700 border border-gray-200 hover:border-green-300';
          }

          return (
            <button
              key={slot}
              onClick={() => !disabled && handleTimeSelect(slot)}
              disabled={disabled}
              className={buttonClass}
            >
              {buttonText}
            </button>
          );
        })}
      </div>
    );
  };

  if (loading || !stadium) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  const stepLabels = user ? ['Date', 'Heure', 'Confirmer'] : ['Date', 'Heure', 'Info', 'Confirmer'];

  return (
    <div className="min-h-screen bg-green-50 pt-22 pb-8">
      <div className="max-w-md mx-auto px-4">
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{stadium.name}</h1>
              {/*   <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                  <span>{stadium.city}</span>
                  <span className="font-medium text-green-600">{stadium.pricePerHour} DH/h</span>
                </div> */}
              </div>
              <button 
                onClick={() => navigate('/stadiums')} 
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6 overflow-x-auto px-1">
          <div className="flex min-w-[320px] items-center justify-between gap-2">
          {stepLabels.map((step, index) => (
            <React.Fragment key={step}>
              <div className="flex w-[84px] shrink-0 flex-col items-center text-center sm:w-[96px]">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep > index + 1
                    ? 'bg-green-100 text-green-600'
                    : currentStep === index + 1
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-400'
                }`}>
                  {currentStep > index + 1 ? '✓' : index + 1}
                </div>
                <span className={`text-xs mt-1 ${
                  currentStep === index + 1 ? 'text-green-600 font-medium' : 'text-gray-500'
                }`}>
                  {step}
                </span>
              </div>
              {index < stepLabels.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  currentStep > index + 1 ? 'bg-green-100' : 'bg-gray-200'
                }`}></div>
              )}
            </React.Fragment>
          ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {currentStep === 1 && (
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-gray-900">
                  {/* Updated to use French locale */}
                  {format(currentMonth, 'MMMM yyyy', { locale: fr })}
                </h3>
                <div className="flex space-x-2">
                  <button 
                    onClick={prevMonth}
                    className="p-1 rounded-md hover:bg-green-50"
                  >
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button 
                    onClick={nextMonth}
                    className="p-1 rounded-md hover:bg-green-50"
                  >
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecaps="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((day, i) => (
                  <div key={i} className="text-center text-xs text-gray-500">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {generateCalendarDays()}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">
                  {/* Updated to use French locale */}
                  {selectedDate && format(parseISO(selectedDate), 'EEEE d MMMM', { locale: fr })}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowWeatherDetails(prev => !prev)}
                    className="inline-flex items-center justify-center p-2 rounded-md border border-green-200 text-green-700 hover:bg-green-50"
                    title="Weather details"
                  >
                    {weatherData?.icon ? (
                      <img
                        src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
                        alt="weather"
                        className="w-6 h-6"
                      />
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.7 1.7A3.5 3.5 0 003 15z" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="text-sm text-green-600 hover:text-green-800"
                  >
                    Changer
                  </button>
                </div>
              </div>

              {showWeatherDetails && (
                <div className="mb-4 rounded-lg border border-green-100 bg-green-50 p-3">
                  {weatherLoading ? (
                    <p className="text-sm text-green-700">Loading weather...</p>
                  ) : weatherError ? (
                    <p className="text-sm text-amber-700">{weatherError}</p>
                  ) : weatherData ? (
                    <div className="flex items-start gap-3">
                      <img
                        src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
                        alt={weatherData.description}
                        className="w-12 h-12 -mt-1"
                      />
                      <div className="text-sm text-green-900">
                        <p className="font-semibold capitalize">{weatherData.description}</p>
                        <p>Temp: {Math.round(weatherData.temp)}°C (min {Math.round(weatherData.minTemp)}° / max {Math.round(weatherData.maxTemp)}°)</p>
                        <p>Humidity: {weatherData.humidity}%</p>
                        <p>Wind: {weatherData.wind} m/s</p>
                        <p>Rain chance: {weatherData.pop}%</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-green-700">No weather data.</p>
                  )}
                </div>
              )}
              
              {renderTimeSlots()}
            </div>
          )}

          {currentStep === 3 && (
            <div className="p-4">
              <h3 className="font-medium text-gray-900 mb-4">Confirmer la réservation</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Stade:</span>
                  <span className="font-medium">{stadium.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">
                    {/* Updated to use French locale */}
                    {selectedDate && format(parseISO(selectedDate), 'EEEE d MMMM', { locale: fr })} à {selectedTime}
                  </span>
                </div>
              {/*   <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Prix:</span>
                  <span className="font-medium text-green-600">{stadium.pricePerHour} DH</span>
                </div> */}
                
                <div className="pt-2">
                  <label className="block text-sm text-gray-600 mb-1">Nombre de joueurs</label>
                  <div className="relative">
                    <select
                      value={numPlayers}
                      onChange={(e) => setNumPlayers(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 appearance-none bg-white pr-8"
                    >
                      <option value={10}>10 Joueurs</option>
                      <option value={14}>14 Joueurs </option>
                      <option value={22}>22 Joueurs </option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowWeatherDetails(false);
                    setCurrentStep(2);
                  }}
                  className="flex-1 py-2 text-sm border border-gray-300 rounded-md hover:bg-green-50"
                >
                  Retour
                </button>
                <button
                  onClick={handleReservation}
                  disabled={isSubmitting || isVerifyingPayment}
                  className={`flex-1 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 ${
                    (isSubmitting || isVerifyingPayment) ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  {(isSubmitting || isVerifyingPayment) ? 'Traitement...' : 'Confirmer'}
                </button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="p-4">
              <h3 className="font-medium text-gray-900 mb-4">Informations invité</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Stade:</span>
                  <span className="font-medium">{stadium.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">
                    {/* Updated to use French locale */}
                    {selectedDate && format(parseISO(selectedDate), 'EEEE d MMMM', { locale: fr })} à {selectedTime}
                  </span>
                </div>
              {/*   <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Prix:</span>
                  <span className="font-medium text-green-600">{stadium.pricePerHour} DH</span>
                </div> */}
                
                <div className="pt-2">
                  <label className="block text-sm text-gray-600 mb-1">Nom complet *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={guestInfo.fullName}
                    onChange={handleGuestInfoChange}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-sm text-gray-600 mb-1">Numéro de téléphone *</label>
                  <input
                    type="tel"
                    name="telephone"
                    value={guestInfo.telephone}
                    onChange={handleGuestInfoChange}
                    className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-green-500 focus:border-green-500 ${
                      guestInfo.telephone && !validateMoroccanPhone(guestInfo.telephone) 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-300'
                    }`}
                    required
                  />
                  {guestInfo.telephone && !validateMoroccanPhone(guestInfo.telephone) && (
                    <p className="mt-1 text-xs text-red-600">
                      Veuillez entrer un numéro de téléphone valide 
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <label className="block text-sm text-gray-600 mb-1">Nombre de joueurs</label>
                  <div className="relative">
                    <select
                      value={numPlayers}
                      onChange={(e) => setNumPlayers(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 appearance-none bg-white pr-8"
                    >
                      <option value={10}>10 Joueurs </option>
                      <option value={14}>14 Joueurs </option>
                      <option value={22}>22 Joueurs </option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowWeatherDetails(false);
                    setCurrentStep(2);
                  }}
                  className="flex-1 py-2 text-sm border border-gray-300 rounded-md hover:bg-green-50"
                >
                  Retour
                </button>
                <button
                  onClick={handleReservation}
                  disabled={isSubmitting || isVerifyingPayment}
                  className={`flex-1 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 ${
                    (isSubmitting || isVerifyingPayment) ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  {(isSubmitting || isVerifyingPayment) ? 'Traitement...' : 'Confirmer'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReservationPage;
