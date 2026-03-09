import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, parseISO, startOfMonth, endOfMonth, addMonths, subMonths, isSameMonth, isToday } from 'date-fns';
import { axiosInstance } from '../../lib/axios';
import { toast } from 'react-hot-toast';
import { useSocket } from '../../context/socket.context';

const CalendarReadOnly = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();

  const [stadium, setStadium] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingCalendar, setLoadingCalendar] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [calendarData, setCalendarData] = useState({});
  
  const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];

  // Fetch stadium data
  useEffect(() => {
    const fetchStadium = async () => {
      try {
        const res = await axiosInstance.get(`/stadium/${id}`);
        setStadium(res.data);
      } catch (err) {
        toast.error("Failed to load stadium");
        navigate("/stadiums");
      } finally {
        setLoading(false);
      }
    };

    fetchStadium();
  }, [id, navigate]);

  // Fetch calendar data
  useEffect(() => {
    const fetchCalendarData = async () => {
      if (!stadium) return;
      
      try {
        setLoadingCalendar(true);
        const res = await axiosInstance.get(`/stadium/getReservedSlots/${id}`);
        
        // Initialize all dates with default values
        const initializedData = {};
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        
        for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
          const dateStr = format(d, 'yyyy-MM-dd');
          initializedData[dateStr] = timeSlots.map(slot => ({
            timeSlot: slot,
            reservedTerrains: 0,
            availableTerrains: stadium.numTer
          }));
        }

        // Merge with server data
        const serverData = res.data.calendar || {};
        Object.keys(serverData).forEach(date => {
          if (initializedData[date]) {
            serverData[date].forEach(slot => {
              const index = initializedData[date].findIndex(s => s.timeSlot === slot.timeSlot);
              if (index !== -1) {
                initializedData[date][index] = slot;
              }
            });
          }
        });

        setCalendarData(initializedData);
      } catch (err) {
        toast.error("Could not load calendar data");
      } finally {
        setLoadingCalendar(false);
      }
    };

    fetchCalendarData();
  }, [id, stadium, currentMonth]);

  // Socket.IO realtime updates
  useEffect(() => {
    if (!socket || !stadium) return;

    const handleReservationUpdate = ({ stadiumId, date, timeSlot, status }) => {
      if (stadiumId !== id) return;

      setCalendarData(prev => {
        const updated = { ...prev };
        
        // Initialize date if not exists
        if (!updated[date]) {
          updated[date] = timeSlots.map(slot => ({
            timeSlot: slot,
            reservedTerrains: 0,
            availableTerrains: stadium.numTer
          }));
        }

        // Find and update the specific slot
        const slotIndex = updated[date].findIndex(slot => slot.timeSlot === timeSlot);
        if (slotIndex !== -1) {
          const slot = updated[date][slotIndex];
          let newReserved = slot.reservedTerrains;
          let newAvailable = slot.availableTerrains;

          if (status === 'confirmed') {
            newReserved += 1;
            newAvailable = Math.max(0, stadium.numTer - newReserved);
          } else if (status === 'cancelled') {
            newReserved = Math.max(0, newReserved - 1);
            newAvailable = Math.max(0, stadium.numTer - newReserved);
          }

          updated[date][slotIndex] = {
            ...slot,
            reservedTerrains: newReserved,
            availableTerrains: newAvailable
          };
        }

        return updated;
      });
    };

    socket.on('reservationConfirmedOrCancelled', handleReservationUpdate);

    return () => {
      socket.off('reservationConfirmedOrCancelled', handleReservationUpdate);
    };
  }, [socket, id, stadium]);

  const renderCalendarDays = () => {
    const days = [];
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const startDay = monthStart.getDay();
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }

    for (let d = 1; d <= monthEnd.getDate(); d++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
      const dateStr = format(date, 'yyyy-MM-dd');
      const isSelected = selectedDate === dateStr;
      const isCurrentMonth = isSameMonth(date, currentMonth);
      const isTodayDate = isToday(date);
      
      // Check if date is fully booked
      const dateBookings = calendarData[dateStr] || [];
      const isFullyBooked = dateBookings.length > 0 && 
        dateBookings.every(slot => slot.availableTerrains === 0);

      days.push(
        <button
          key={dateStr}
          onClick={() => setSelectedDate(dateStr)}
          disabled={!isCurrentMonth}
          className={`h-10 w-10 rounded-full text-sm flex items-center justify-center ${
            isSelected 
              ? 'bg-green-600 text-white' 
              : isTodayDate 
                ? 'border-2 border-green-500' 
                : isFullyBooked 
                  ? 'bg-red-100 text-red-700' 
                  : isCurrentMonth 
                    ? 'text-gray-700 hover:bg-green-100' 
                    : 'text-gray-400'
          }`}
          title={isFullyBooked ? "All terrains are booked for this day" : ""}
        >
          {d}
        </button>
      );
    }

    return days;
  };

  const renderTimeSlots = () => {
    if (loadingCalendar) {
      return (
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">
            Loading availability...
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {timeSlots.map(slot => (
              <div key={slot} className="p-2 rounded-md text-sm border border-gray-200 bg-gray-50 animate-pulse h-16"></div>
            ))}
          </div>
        </div>
      );
    }

    if (!selectedDate || !stadium) return null;
    
    const slotsData = calendarData[selectedDate] || timeSlots.map(slot => ({
      timeSlot: slot,
      reservedTerrains: 0,
      availableTerrains: stadium.numTer
    }));

    return (
      <div className="mt-4">
        <h3 className="text-lg font-medium mb-2">
          Availability for {format(parseISO(selectedDate), 'EEEE, MMMM d')}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {slotsData.map(slot => {
            const isBooked = slot.availableTerrains === 0;
            const isPartiallyBooked = slot.availableTerrains > 0 && slot.availableTerrains < stadium.numTer;

            return (
              <div
                key={slot.timeSlot}
                className={`p-2 rounded-md text-sm border ${
                  isBooked
                    ? 'bg-red-100 text-red-800 border-red-200'
                    : isPartiallyBooked
                      ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                      : 'bg-green-100 text-green-800 border-green-200'
                }`}
              >
                <div className="font-medium">{slot.timeSlot}</div>
                <div>
                  {isBooked 
                    ? 'Fully booked' 
                    : `${slot.availableTerrains} of ${stadium.numTer} available`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
    setLoadingCalendar(true);
  };

  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
    setLoadingCalendar(true);
  };

  if (loading || !stadium) {
    return <div className="min-h-screen flex justify-center items-center">Loading stadium information...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-md p-6 rounded-xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{stadium.name}</h1>
          <p className="text-gray-600">{stadium.city}</p>
          <p className="text-gray-600">Total terrains: {stadium.numTer}</p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/2">
            <div className="flex justify-between items-center mb-4">
              <button 
                onClick={prevMonth}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                &lt;
              </button>
              <h2 className="text-lg font-semibold">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <button 
                onClick={nextMonth}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                &gt;
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2 text-xs text-center text-gray-500">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
                <div key={i}>{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">{renderCalendarDays()}</div>
          </div>

          <div className="md:w-1/2">
            {selectedDate && renderTimeSlots()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarReadOnly;