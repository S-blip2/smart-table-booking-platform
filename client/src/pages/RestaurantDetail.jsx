import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  MapPin,
  Clock,
  Phone,
  Users,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Info,
  ArrowLeft
} from 'lucide-react';

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { socket, joinRestaurant, leaveRestaurant } = useSocket();

  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tablesLoading, setTablesLoading] = useState(false);

  // Booking selection state
  const todayStr = new Date().toISOString().split('T')[0];
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('19:00');
  const [partySize, setPartySize] = useState('2');
  const [notes, setNotes] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);

  // Status feedback
  const [submitting, setSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState('');
  const [successBooking, setSuccessBooking] = useState(null);

  const calculateEndTime = (startStr) => {
    const [h, m] = startStr.split(':').map(Number);
    const totalMinutes = h * 60 + m + 90; // Standard 90 min slot
    const endH = Math.floor(totalMinutes / 60) % 24;
    const endM = totalMinutes % 60;
    return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  };

  const [endTime, setEndTime] = useState(calculateEndTime('19:00'));

  const handleStartTimeChange = (newStart) => {
    setStartTime(newStart);
    setEndTime(calculateEndTime(newStart));
    setSelectedTable(null);
    setConflictError('');
  };

  // 1. Fetch Restaurant details
  useEffect(() => {
    async function loadRestaurant() {
      try {
        const res = await api.get(`/restaurants/${id}`);
        if (res.data.success) {
          setRestaurant(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load restaurant', err);
      } finally {
        setLoading(false);
      }
    }
    loadRestaurant();
  }, [id]);

  // 2. Fetch live table availability
  const fetchTableAvailability = async () => {
    if (!id || !bookingDate || !startTime || !endTime) return;
    setTablesLoading(true);
    setConflictError('');
    try {
      const res = await api.get(`/tables/restaurant/${id}`, {
        params: {
          bookingDate,
          startTime,
          endTime,
          partySize
        }
      });
      if (res.data.success) {
        setTables(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load tables', err);
    } finally {
      setTablesLoading(false);
    }
  };

  useEffect(() => {
    fetchTableAvailability();
  }, [id, bookingDate, startTime, endTime, partySize]);

  // 3. Socket.io Real-Time Room Join & Live Availability Listeners
  useEffect(() => {
    joinRestaurant(id);

    if (socket) {
      const handleAvailabilityChanged = (payload) => {
        if (payload.restaurantId === id && payload.bookingDate === bookingDate) {
          console.log('[Socket.io] Real-time table status update received:', payload);
          fetchTableAvailability();
        }
      };

      socket.on('table:availabilityChanged', handleAvailabilityChanged);

      return () => {
        socket.off('table:availabilityChanged', handleAvailabilityChanged);
        leaveRestaurant(id);
      };
    }
  }, [socket, id, bookingDate]);

  // 4. Submit Booking
  const handleBookTable = async (e) => {
    e.preventDefault();
    setConflictError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/restaurants/${id}` } });
      return;
    }

    if (!selectedTable) {
      setConflictError('Please select an available table first.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        restaurantId: id,
        tableId: selectedTable._id,
        partySize: Number(partySize),
        bookingDate,
        startTime,
        endTime,
        notes
      };

      const res = await api.post('/bookings', payload);
      if (res.data.success) {
        setSuccessBooking(res.data.data);
        setSelectedTable(null);
        fetchTableAvailability();
      }
    } catch (err) {
      console.error('Booking submission error:', err);
      if (err.response && err.response.status === 409) {
        setConflictError(
          err.response.data.message ||
          'Conflict: This table was just booked by another diner for an overlapping time! Please select an alternate table.'
        );
        fetchTableAvailability();
      } else {
        setConflictError(
          err.response?.data?.message || 'Failed to place reservation. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-eggplant-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="font-serif text-2xl font-bold text-eggplant-950">Venue Not Found</h2>
        <Link to="/restaurants" className="mt-4 inline-block text-eggplant-800 font-semibold underline">
          ← Back to restaurant portfolio
        </Link>
      </div>
    );
  }

  const timeSlots = [
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <div>
        <Link
          to="/restaurants"
          className="inline-flex items-center text-xs font-semibold text-stone-500 hover:text-eggplant-800 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4 mr-1 text-eggplant-800" />
          <span>Back to all dining venues</span>
        </Link>
      </div>

      {/* Hero Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-eggplant-950 shadow-xl min-h-[320px] flex flex-col justify-end border border-eggplant-800">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-eggplant-950 via-eggplant-900/75 to-transparent" />

        <div className="relative p-6 sm:p-10 text-beige-100 z-10 space-y-3">
          <div className="flex flex-wrap gap-2">
            {restaurant.cuisine.map((c, i) => (
              <span
                key={i}
                className="text-[10px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-beige-100/20 text-beige-100 backdrop-blur-md border border-beige-100/30"
              >
                {c}
              </span>
            ))}
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white">
            {restaurant.name}
          </h1>

          <p className="text-xs sm:text-sm text-beige-200/80 max-w-3xl leading-relaxed font-light">
            {restaurant.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-beige-200 pt-2">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1 text-champagne-300 shrink-0" />
              <span>{restaurant.address}, {restaurant.city}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1 text-champagne-300 shrink-0" />
              <span>{restaurant.openingTime} - {restaurant.closingTime}</span>
            </div>
            {restaurant.phone && (
              <div className="flex items-center">
                <Phone className="w-4 h-4 mr-1 text-champagne-300 shrink-0" />
                <span>{restaurant.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reservation & Table Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Schedule & Table Grid */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Select Schedule */}
          <div className="bg-white p-6 rounded-3xl border border-beige-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-beige-100 pb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-full bg-eggplant-800 text-beige-100 flex items-center justify-center text-xs font-bold font-serif">
                  1
                </div>
                <h3 className="font-serif font-bold text-eggplant-950 text-lg">Select Date & Timing</h3>
              </div>
              <div className="text-xs text-stone-500 flex items-center space-x-1.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-eggplant-700" />
                <span>Concurrency Table Lock</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Date */}
              <div>
                <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5 flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-eggplant-700" />
                  Date
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setSelectedTable(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
                />
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5 flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-700" />
                  Time Slot
                </label>
                <select
                  value={startTime}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl border border-beige-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
                >
                  {timeSlots.map((t) => (
                    <option key={t} value={t}>
                      {t} (90 mins dining)
                    </option>
                  ))}
                </select>
              </div>

              {/* Party Size */}
              <div>
                <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5 flex items-center">
                  <Users className="w-3.5 h-3.5 mr-1 text-eggplant-700" />
                  Party Size
                </label>
                <select
                  value={partySize}
                  onChange={(e) => {
                    setPartySize(e.target.value);
                    setSelectedTable(null);
                  }}
                  className="w-full px-3 py-2.5 rounded-2xl border border-beige-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-beige-100/80 p-3 rounded-2xl border border-beige-200 flex items-center justify-between text-xs text-eggplant-950">
              <span>
                Selected Window: <strong>{bookingDate}</strong> ({startTime} — {endTime})
              </span>
              <span className="text-[10px] text-eggplant-900 bg-white font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-beige-300">
                Verified Availability
              </span>
            </div>
          </div>

          {/* Step 2: Interactive Table Grid */}
          <div className="bg-white p-6 rounded-3xl border border-beige-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-beige-100 pb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-full bg-eggplant-800 text-beige-100 flex items-center justify-center text-xs font-bold font-serif">
                  2
                </div>
                <h3 className="font-serif font-bold text-eggplant-950 text-lg">Choose Your Table</h3>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-eggplant-800" />
                  <span className="text-stone-500">Available</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="text-stone-500">Reserved</span>
                </span>
              </div>
            </div>

            {tablesLoading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-2 text-stone-400">
                <div className="w-6 h-6 border-2 border-eggplant-800 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs">Checking real-time slot locks...</span>
              </div>
            ) : tables.length === 0 ? (
              <div className="py-10 text-center text-stone-400 text-xs">
                No active tables registered for this venue yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {tables.map((table) => {
                  const isAvailable = table.isAvailable !== false;
                  const canFitParty = table.capacity >= Number(partySize);
                  const isSelectable = isAvailable && canFitParty;
                  const isSelected = selectedTable?._id === table._id;

                  return (
                    <div
                      key={table._id}
                      onClick={() => {
                        if (isSelectable) {
                          setSelectedTable(table);
                          setConflictError('');
                        }
                      }}
                      className={`relative p-4 rounded-2xl border transition-all ${
                        isSelected
                          ? 'border-eggplant-800 bg-beige-100 ring-2 ring-eggplant-700/30 shadow-md cursor-pointer'
                          : isSelectable
                          ? 'border-beige-300 hover:border-eggplant-600 bg-white hover:bg-beige-50/70 cursor-pointer shadow-2xs'
                          : !canFitParty
                          ? 'border-beige-200 bg-beige-50/50 opacity-60 cursor-not-allowed'
                          : 'border-rose-200 bg-rose-50/40 opacity-70 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-serif font-bold text-eggplant-950 text-base">{table.tableNumber}</h4>
                          <div className="text-[11px] text-stone-500 capitalize mt-0.5">
                            {table.locationType} arrangement
                          </div>
                        </div>

                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-eggplant-800 text-beige-100 flex items-center justify-center">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                        ) : isSelectable ? (
                          <div className="w-2.5 h-2.5 rounded-full bg-eggplant-800 mt-1" />
                        ) : !isAvailable ? (
                          <div className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-1" />
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full bg-stone-300 mt-1" />
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-beige-100">
                        <span className="flex items-center text-stone-600 text-[11px]">
                          <Users className="w-3.5 h-3.5 mr-1 text-eggplant-700" />
                          Seats {table.capacity}
                        </span>

                        {!isAvailable ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                            Booked
                          </span>
                        ) : !canFitParty ? (
                          <span className="text-[10px] font-medium text-stone-500 bg-beige-200 px-2 py-0.5 rounded">
                            Needs {partySize} seats
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-eggplant-800 bg-beige-100 px-2 py-0.5 rounded">
                            Available
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Reservation Confirmation Card */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <div className="bg-white p-6 rounded-3xl border border-beige-200 shadow-xs space-y-5">
            <h3 className="font-serif font-bold text-eggplant-950 text-xl border-b border-beige-100 pb-3">
              Reservation Summary
            </h3>

            {conflictError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                <div className="flex items-center font-bold">
                  <AlertTriangle className="w-4 h-4 mr-1.5 shrink-0 text-rose-600" />
                  <span>Double-Booking Conflict Notice:</span>
                </div>
                <p className="leading-relaxed">{conflictError}</p>
              </div>
            )}

            {selectedTable ? (
              <div className="space-y-4 text-xs">
                <div className="bg-beige-100 p-4 rounded-2xl border border-beige-200 space-y-2 text-stone-600">
                  <div className="flex justify-between">
                    <span>Venue:</span>
                    <span className="font-semibold text-eggplant-950">{restaurant.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Selected Table:</span>
                    <span className="font-bold text-eggplant-800">{selectedTable.tableNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Seating:</span>
                    <span className="font-medium text-eggplant-950">{selectedTable.capacity} guests</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-semibold text-eggplant-950">{bookingDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Window:</span>
                    <span className="font-semibold text-eggplant-950">{startTime} — {endTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Guests:</span>
                    <span className="font-semibold text-eggplant-950">{partySize} persons</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Anniversary dinner, sommelier pairing, dietary preferences..."
                    className="w-full px-3 py-2 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
                  />
                </div>

                <button
                  onClick={handleBookTable}
                  disabled={submitting}
                  className="w-full py-3 rounded-2xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 font-bold text-xs uppercase tracking-wider shadow-md shadow-eggplant-900/20 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-beige-100 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Confirm & Lock Table</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="py-8 text-center text-stone-400 text-xs space-y-2">
                <Info className="w-6 h-6 mx-auto text-beige-300" />
                <p>Select an available table in Step 2 to complete your reservation.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {successBooking && (
        <div className="fixed inset-0 z-50 bg-eggplant-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl shadow-2xl border border-beige-200 p-7 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-beige-100 text-eggplant-800 flex items-center justify-center mx-auto border border-beige-300">
              <CheckCircle2 className="w-8 h-8 text-eggplant-800" />
            </div>

            <h3 className="font-serif text-2xl font-bold text-eggplant-950">
              Reservation Placed
            </h3>

            <p className="text-xs text-stone-600 leading-relaxed font-light">
              Your reservation for table <strong>{successBooking.tableId?.tableNumber}</strong> on{' '}
              <strong>{successBooking.bookingDate}</strong> at <strong>{successBooking.startTime}</strong> has been registered with status{' '}
              <span className="font-semibold text-eggplant-800 uppercase">Pending Restaurateur Confirmation</span>.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <Link
                to="/my-bookings"
                className="w-full py-2.5 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                View My Reservations
              </Link>
              <button
                onClick={() => setSuccessBooking(null)}
                className="w-full py-2.5 rounded-xl border border-beige-300 text-eggplant-950 hover:bg-beige-50 font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
