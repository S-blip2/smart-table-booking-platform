import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import {
  CalendarCheck,
  Clock,
  MapPin,
  Users,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Ban,
  ArrowRight,
  Phone
} from 'lucide-react';

export default function CustomerBookings() {
  const { socket } = useSocket();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Socket.io listener for real-time status changes
  useEffect(() => {
    if (socket) {
      const handleStatusChanged = (updatedBooking) => {
        console.log('[Socket.io] Booking status updated:', updatedBooking);
        setBookings((prev) =>
          prev.map((b) => (b._id === updatedBooking._id ? updatedBooking : b))
        );
      };

      socket.on('booking:statusChanged', handleStatusChanged);

      return () => {
        socket.off('booking:statusChanged', handleStatusChanged);
      };
    }
  }, [socket]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this table reservation?')) return;
    setCancellingId(bookingId);
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, {
        status: 'cancelled'
      });
      if (res.data.success) {
        fetchBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-champagne-100/90 text-eggplant-900 border border-champagne-300/80 animate-pulse">
            <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-700" /> Pending Confirmation
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" /> Rejected
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-eggplant-50 text-eggplant-900 border border-eggplant-200">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-eggplant-700" /> Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-beige-100 text-eggplant-700 border border-beige-200">
            <Ban className="w-3.5 h-3.5 mr-1 text-eggplant-400" /> Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-eggplant-600 bg-beige-200/70 px-3 py-1 rounded-full border border-beige-300/60">
          My Itinerary
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-eggplant-950 tracking-tight mt-2">
          My Table Reservations
        </h1>
        <p className="text-sm text-eggplant-700/80 mt-1">
          Track real-time confirmation status, details, or cancel your reservations
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 bg-white/80 rounded-2xl border border-beige-200/80 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white/95 rounded-2xl border border-beige-200/80 p-12 text-center space-y-4 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.06)]">
          <div className="w-14 h-14 rounded-full bg-beige-100 text-eggplant-800 border border-beige-200 flex items-center justify-center mx-auto">
            <CalendarCheck className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-serif font-bold text-eggplant-950">No Reservations Yet</h3>
          <p className="text-sm text-eggplant-700/70 max-w-sm mx-auto">
            You haven't booked any tables yet. Find a fine dining restaurant and reserve your table in real-time!
          </p>
          <Link
            to="/restaurants"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white font-semibold text-xs tracking-wide shadow-sm shadow-eggplant-800/20 transition-all hover:-translate-y-0.5"
          >
            <span>Browse Restaurants</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white/95 p-5 sm:p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] hover:border-eggplant-300 hover:shadow-[0_8px_30px_-6px_rgba(97,64,81,0.08)] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            >
              <div className="flex items-start space-x-4">
                {b.restaurantId?.imageUrl && (
                  <img
                    src={b.restaurantId.imageUrl}
                    alt={b.restaurantId.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 hidden sm:block border border-beige-200/80 shadow-sm"
                  />
                )}
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-serif font-bold text-eggplant-950 text-lg">
                      {b.restaurantId?.name || 'Restaurant'}
                    </h3>
                    {getStatusBadge(b.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-eggplant-700/80">
                    <span className="font-semibold text-eggplant-900 bg-beige-100/90 border border-beige-200/80 px-2.5 py-0.5 rounded-lg">
                      Table: {b.tableId?.tableNumber || 'Assigned Table'}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                      {b.bookingDate} ({b.startTime} - {b.endTime})
                    </span>
                    <span className="flex items-center">
                      <Users className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                      {b.partySize} Guests
                    </span>
                  </div>

                  {b.restaurantId?.address && (
                    <div className="flex items-center text-xs text-eggplant-600/70">
                      <MapPin className="w-3.5 h-3.5 mr-1 shrink-0 text-eggplant-400" />
                      <span>{b.restaurantId.address}, {b.restaurantId.city}</span>
                    </div>
                  )}

                  {b.notes && (
                    <p className="text-xs text-eggplant-800 italic mt-1 bg-beige-50/80 p-2.5 rounded-lg border border-beige-200/70">
                      Notes: "{b.notes}"
                    </p>
                  )}

                  {b.rejectionReason && b.status === 'rejected' && (
                    <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-100 mt-1">
                      Reason: {b.rejectionReason}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-beige-100 gap-2">
                <div className="text-[11px] text-eggplant-500/70">
                  Booked on {new Date(b.createdAt).toLocaleDateString()}
                </div>

                {(b.status === 'pending' || b.status === 'confirmed') && (
                  <button
                    onClick={() => handleCancelBooking(b._id)}
                    disabled={cancellingId === b._id}
                    className="px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    {cancellingId === b._id ? 'Cancelling...' : 'Cancel Reservation'}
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
