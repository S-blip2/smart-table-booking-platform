import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import {
  ClipboardList,
  Check,
  X,
  Clock,
  Users,
  Calendar,
  Phone,
  Mail,
  Store,
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export default function BookingRequests() {
  const { socket } = useSocket();
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'confirmed' | 'all'
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [newRequestNotification, setNewRequestNotification] = useState(false);

  useEffect(() => {
    async function loadRestaurants() {
      try {
        const res = await api.get('/restaurants/owner/my');
        if (res.data.success && res.data.data.length > 0) {
          setRestaurants(res.data.data);
          setSelectedRestId(res.data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load restaurants', err);
      } finally {
        setLoading(false);
      }
    }
    loadRestaurants();
  }, []);

  const fetchBookings = async () => {
    if (!selectedRestId) return;
    try {
      const res = await api.get(`/bookings/restaurant/${selectedRestId}`);
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedRestId]);

  // Socket.io: Listen for incoming requests in real-time
  useEffect(() => {
    if (socket && selectedRestId) {
      const handleNewRequest = (newBooking) => {
        console.log('[Socket.io] Incoming real-time booking request!', newBooking);
        if (newBooking.restaurantId._id === selectedRestId || newBooking.restaurantId === selectedRestId) {
          setBookings((prev) => [newBooking, ...prev]);
          setNewRequestNotification(true);
          setTimeout(() => setNewRequestNotification(false), 5000);
        }
      };

      socket.on('booking:newRequest', handleNewRequest);

      return () => {
        socket.off('booking:newRequest', handleNewRequest);
      };
    }
  }, [socket, selectedRestId]);

  const handleUpdateStatus = async (bookingId, newStatus, reason = '') => {
    setActionLoadingId(bookingId);
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, {
        status: newStatus,
        rejectionReason: reason
      });
      if (res.data.success) {
        fetchBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'pending') return b.status === 'pending';
    if (activeTab === 'confirmed') return b.status === 'confirmed';
    return true; // 'all'
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Real-time Notification Banner */}
      {newRequestNotification && (
        <div className="bg-gradient-to-r from-eggplant-950 via-eggplant-900 to-eggplant-800 text-beige-50 px-5 py-3.5 rounded-2xl shadow-xl shadow-eggplant-950/20 border border-eggplant-700/60 flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-3 text-sm font-bold">
            <Sparkles className="w-5 h-5 text-champagne-300 shrink-0" />
            <span className="font-serif tracking-wide">New Real-Time Table Reservation Received!</span>
          </div>
          <span className="text-xs font-semibold bg-champagne-500/30 text-champagne-100 border border-champagne-400/40 px-2.5 py-0.5 rounded-full">
            Just Now
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-eggplant-600 bg-beige-200/70 px-3 py-1 rounded-full border border-beige-300/60">
            Service Desk
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-eggplant-950 tracking-tight mt-2">
            Booking Requests & Seating Orders
          </h1>
          <p className="text-sm text-eggplant-700/80 mt-1">
            Review incoming reservation requests, approve seating, and maintain dining flow
          </p>
        </div>

        {/* Restaurant Picker */}
        {restaurants.length > 0 && (
          <div className="flex items-center space-x-2 bg-white/95 px-3.5 py-2 rounded-xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)]">
            <Store className="w-4 h-4 text-eggplant-800 shrink-0" />
            <select
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-eggplant-950 focus:outline-none cursor-pointer"
            >
              {restaurants.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-beige-200/80 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
            activeTab === 'pending'
              ? 'bg-champagne-100/90 text-eggplant-950 border border-champagne-300/80 shadow-sm'
              : 'text-eggplant-700 hover:bg-beige-100/60'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-eggplant-700" />
          <span>Pending ({bookings.filter((b) => b.status === 'pending').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('confirmed')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
            activeTab === 'confirmed'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 shadow-sm'
              : 'text-eggplant-700 hover:bg-beige-100/60'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Confirmed ({bookings.filter((b) => b.status === 'confirmed').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-eggplant-800 text-white shadow-sm shadow-eggplant-800/20'
              : 'text-eggplant-700 hover:bg-beige-100/60'
          }`}
        >
          All Records ({bookings.length})
        </button>
      </div>

      {/* Booking Cards Queue */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white/80 rounded-2xl border border-beige-200/80 animate-pulse" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white/95 rounded-2xl border border-beige-200/80 p-12 text-center space-y-3 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.06)]">
          <div className="w-14 h-14 rounded-full bg-beige-100 text-eggplant-700 border border-beige-200 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-serif font-bold text-eggplant-950">No {activeTab} bookings found</h3>
          <p className="text-xs text-eggplant-600/70 max-w-sm mx-auto">
            Reservations matching this filter will appear here in real-time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b._id}
              className={`p-5 sm:p-6 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5 ${
                b.status === 'pending'
                  ? 'border-champagne-300/80 bg-champagne-50/40 shadow-sm ring-1 ring-champagne-400/20'
                  : 'border-beige-200/80 bg-white/95 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] hover:border-eggplant-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-serif font-bold text-eggplant-950 text-lg">
                    {b.customerId?.name || 'Customer'}
                  </h3>
                  <span
                    className={`inline-flex items-center text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : b.status === 'pending'
                        ? 'bg-champagne-100/90 text-eggplant-900 border-champagne-300/80 animate-pulse'
                        : b.status === 'rejected'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-beige-100 text-eggplant-600 border-beige-200'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="font-semibold text-xs text-eggplant-900 bg-beige-100/90 border border-beige-200/80 px-2.5 py-0.5 rounded-md">
                    Table: {b.tableId?.tableNumber} ({b.tableId?.capacity} guests cap)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-eggplant-700/80">
                  <span className="flex items-center font-semibold">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                    {b.bookingDate}
                  </span>
                  <span className="flex items-center font-semibold">
                    <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                    {b.startTime} - {b.endTime}
                  </span>
                  <span className="flex items-center">
                    <Users className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                    Party of {b.partySize}
                  </span>
                  {b.customerId?.phone && (
                    <span className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                      {b.customerId.phone}
                    </span>
                  )}
                  {b.customerId?.email && (
                    <span className="flex items-center">
                      <Mail className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                      {b.customerId.email}
                    </span>
                  )}
                </div>

                {b.notes && (
                  <p className="text-xs text-eggplant-800 italic bg-beige-50/80 p-2.5 rounded-lg border border-beige-200/70">
                    Customer Note: "{b.notes}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-beige-100 shrink-0">
                {b.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(b._id, 'confirmed')}
                      disabled={actionLoadingId === b._id}
                      className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm shadow-emerald-700/20 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve Booking</span>
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Optional reason for rejection:');
                        handleUpdateStatus(b._id, 'rejected', reason || '');
                      }}
                      disabled={actionLoadingId === b._id}
                      className="flex-1 md:flex-initial px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs transition-colors disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {b.status === 'confirmed' && (
                  <button
                    onClick={() => handleUpdateStatus(b._id, 'completed')}
                    disabled={actionLoadingId === b._id}
                    className="px-4 py-2 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white font-semibold text-xs shadow-sm shadow-eggplant-800/20 transition-colors disabled:opacity-50"
                  >
                    Mark as Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
