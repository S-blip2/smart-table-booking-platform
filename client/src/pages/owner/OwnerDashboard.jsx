import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  Store,
  Grid,
  ClipboardList,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Plus
} from 'lucide-react';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const restRes = await api.get('/restaurants/owner/my');
        if (restRes.data.success) {
          const rests = restRes.data.data;
          setRestaurants(rests);

          if (rests.length > 0) {
            // Load bookings for first restaurant
            const bookRes = await api.get(`/bookings/restaurant/${rests[0]._id}`);
            if (bookRes.data.success) {
              setBookings(bookRes.data.data);
            }
          }
        }
      } catch (err) {
        console.error('Error loading dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-eggplant-950 via-eggplant-900 to-eggplant-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-eggplant-950/15 border border-eggplant-800/60">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest bg-white/15 text-beige-100 px-3 py-1 rounded-full border border-white/10">
            Restaurant Owner Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight mt-2 text-beige-50">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-beige-200/80 mt-1">
            Manage your fine dining venues, seating inventories, and real-time patron bookings.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/owner/restaurants"
            className="px-4 py-2.5 rounded-xl bg-beige-100 text-eggplant-950 hover:bg-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Restaurants</span>
          </Link>
          <Link
            to="/owner/bookings"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center space-x-1.5"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Incoming Bookings</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-eggplant-500 uppercase tracking-wider">Restaurants</span>
            <div className="text-2xl font-serif font-bold text-eggplant-950 mt-1">{restaurants.length}</div>
            <span className="text-[11px] text-emerald-700 font-medium">Active listings</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-beige-100 text-eggplant-800 border border-beige-200 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-eggplant-500 uppercase tracking-wider">Pending Requests</span>
            <div className="text-2xl font-serif font-bold text-champagne-600 mt-1">{pendingCount}</div>
            <span className="text-[11px] text-champagne-700 font-medium">Awaiting decision</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-champagne-100 text-eggplant-900 border border-champagne-200 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-eggplant-500 uppercase tracking-wider">Confirmed Bookings</span>
            <div className="text-2xl font-serif font-bold text-emerald-700 mt-1">{confirmedCount}</div>
            <span className="text-[11px] text-emerald-700 font-medium">Ready to dine</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-eggplant-500 uppercase tracking-wider">Total Bookings</span>
            <div className="text-2xl font-serif font-bold text-eggplant-950 mt-1">{bookings.length}</div>
            <span className="text-[11px] text-eggplant-600 font-medium">All-time tracked</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-eggplant-50 text-eggplant-800 border border-eggplant-100 flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Quick Access Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Restaurants Preview */}
        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-eggplant-950 text-lg">My Listed Restaurants</h3>
            <Link to="/owner/restaurants" className="text-xs font-semibold text-eggplant-700 hover:text-eggplant-900">
              Manage All →
            </Link>
          </div>

          {restaurants.length === 0 ? (
            <div className="py-8 text-center text-eggplant-400 text-sm">
              You haven't listed any restaurants yet. Click "Manage Restaurants" to add your venue.
            </div>
          ) : (
            <div className="space-y-3">
              {restaurants.map((r) => (
                <div key={r._id} className="p-3.5 rounded-xl border border-beige-200/80 flex items-center justify-between hover:bg-beige-50/60 transition-colors">
                  <div className="flex items-center space-x-3">
                    <img src={r.imageUrl} alt={r.name} className="w-12 h-12 rounded-lg object-cover border border-beige-200" />
                    <div>
                      <h4 className="font-serif font-bold text-eggplant-950 text-sm">{r.name}</h4>
                      <p className="text-xs text-eggplant-600/70">{r.cuisine.join(', ')} • {r.city}</p>
                    </div>
                  </div>
                  <Link
                    to="/owner/tables"
                    className="px-3 py-1.5 rounded-lg border border-beige-300 hover:border-eggplant-700 text-xs font-semibold text-eggplant-800 hover:text-eggplant-950 hover:bg-beige-100/50 transition-colors"
                  >
                    View Tables
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Requests Stream */}
        <div className="bg-white/95 p-6 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-eggplant-950 text-lg">Pending Booking Approvals</h3>
            <Link to="/owner/bookings" className="text-xs font-semibold text-eggplant-700 hover:text-eggplant-900">
              Open Queue →
            </Link>
          </div>

          {pendingCount === 0 ? (
            <div className="py-8 text-center text-eggplant-400 text-sm">
              No pending booking requests at this time.
            </div>
          ) : (
            <div className="space-y-3">
              {bookings
                .filter((b) => b.status === 'pending')
                .slice(0, 3)
                .map((b) => (
                  <div key={b._id} className="p-3.5 rounded-xl border border-champagne-300/80 bg-champagne-50/50 flex items-center justify-between">
                    <div>
                      <div className="font-serif font-bold text-eggplant-950 text-sm">
                        {b.customerId?.name || 'Customer'} • {b.partySize} Guests
                      </div>
                      <div className="text-xs text-eggplant-700/70 mt-0.5">
                        Table: {b.tableId?.tableNumber} • {b.bookingDate} at {b.startTime}
                      </div>
                    </div>
                    <Link
                      to="/owner/bookings"
                      className="px-3.5 py-1.5 rounded-lg bg-eggplant-800 hover:bg-eggplant-900 text-white text-xs font-semibold shadow-sm"
                    >
                      Review
                    </Link>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
