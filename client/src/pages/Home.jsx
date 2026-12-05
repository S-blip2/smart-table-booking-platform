import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  Search,
  Sparkles,
  Users,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Store
} from 'lucide-react';

export default function Home({ onOpenAI }) {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [selectedCuisine, setSelectedCuisine] = useState('');

  const popularCuisines = ['All', 'Italian', 'Japanese', 'Steakhouse', 'Mexican', 'Continental'];

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await api.get('/restaurants');
        if (res.data.success) {
          setRestaurants(res.data.data.slice(0, 4));
        }
      } catch (err) {
        console.warn('Failed to load featured restaurants');
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (partySize) params.set('partySize', partySize);
    if (selectedCuisine && selectedCuisine !== 'All') params.set('cuisine', selectedCuisine);
    navigate(`/restaurants?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-24 lg:pb-32 bg-gradient-to-b from-beige-100 via-beige-50 to-white border-b border-beige-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Subtle Luxury Badge */}
          <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-white border border-beige-300 text-eggplant-900 text-xs font-semibold tracking-wider uppercase mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-eggplant-700 animate-pulse" />
            <span>AI-Curated Table Reservations</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold text-eggplant-950 tracking-tight max-w-4xl mx-auto leading-tight">
            Reserve Your Table.{' '}
            <span className="italic font-normal text-eggplant-700 block sm:inline">
              With Absolute Distinction.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed font-light">
            Discover culinary destinations, receive bespoke Gemini AI dining advice, and lock in your table instantly with guaranteed zero double-bookings.
          </p>

          {/* Quick Search Card */}
          <div className="mt-12 max-w-3xl mx-auto bg-white rounded-3xl shadow-xl shadow-eggplant-950/5 border border-beige-200/90 p-3 sm:p-4">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 relative flex items-center">
                <Search className="w-4 h-4 text-stone-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Restaurant, cuisine, or district..."
                  className="w-full pl-11 pr-3 py-3 rounded-2xl bg-beige-50/70 border border-beige-200 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:bg-white transition-all text-eggplant-950"
                />
              </div>

              <div className="sm:col-span-4 relative flex items-center">
                <Users className="w-4 h-4 text-stone-400 absolute left-4 pointer-events-none" />
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(e.target.value)}
                  className="w-full pl-11 pr-3 py-3 rounded-2xl bg-beige-50/70 border border-beige-200 text-sm text-eggplant-950 font-medium focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:bg-white transition-all"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full h-full min-h-[48px] rounded-2xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 font-semibold text-xs uppercase tracking-wider shadow-md shadow-eggplant-900/20 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01]"
                >
                  <span>Find Tables</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Popular Cuisines Chips */}
            <div className="mt-3 pt-3 border-t border-beige-100 flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-stone-400 font-medium mr-1 shrink-0 uppercase tracking-widest text-[10px]">Cuisine:</span>
              {popularCuisines.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCuisine(c === selectedCuisine ? '' : c)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors shrink-0 ${
                    selectedCuisine === c
                      ? 'bg-eggplant-800 text-beige-100 shadow-2xs'
                      : 'bg-beige-100/90 text-eggplant-900 hover:bg-beige-200'
                  }`}
                >
                  {c}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenAI}
                className="ml-auto shrink-0 flex items-center space-x-1.5 text-xs font-semibold text-eggplant-800 hover:text-eggplant-950 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-eggplant-600" />
                <span>Ask Gemini AI</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Architecture Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-7 rounded-3xl border border-beige-200 shadow-xs hover:border-eggplant-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-100 text-eggplant-800 flex items-center justify-center border border-beige-300/80">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-eggplant-950 text-xl">Guaranteed Seating</h3>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                Our smart reservation engine ensures zero double-bookings, instantly locking your selected table the moment your booking is submitted.
              </p>
            </div>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-beige-200 shadow-xs hover:border-eggplant-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-100 text-eggplant-800 flex items-center justify-center border border-beige-300/80">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-eggplant-950 text-xl">AI Dining Concierge</h3>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                Your personal sommelier and dining advisor curates the finest culinary experiences matched to your occasion, taste, and party size.
              </p>
            </div>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-beige-200 shadow-xs hover:border-eggplant-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-100 text-eggplant-800 flex items-center justify-center border border-beige-300/80">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-eggplant-950 text-xl">Real-Time Table Availability</h3>
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                View live floor plan seating in real-time. Receive instant status updates and booking confirmations directly from restaurant hosts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-eggplant-950">
              Featured Venues
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Curated dining destinations with real-time slot reservation
            </p>
          </div>
          <Link
            to="/restaurants"
            className="text-xs font-bold uppercase tracking-wider text-eggplant-800 hover:text-eggplant-950 flex items-center space-x-1.5"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-3xl border border-beige-200 h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.map((rest) => (
              <div
                key={rest._id}
                className="bg-white rounded-3xl border border-beige-200 shadow-xs hover:shadow-lg hover:border-eggplant-400 transition-all flex flex-col overflow-hidden group"
              >
                <div className="relative h-50 overflow-hidden bg-beige-100">
                  <img
                    src={rest.imageUrl}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-eggplant-950 shadow-xs border border-beige-200">
                    {rest.city}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {rest.cuisine.slice(0, 2).map((c, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-semibold uppercase tracking-wider text-eggplant-800 bg-beige-100 px-2 py-0.5 rounded-md"
                        >
                          {c}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-serif font-bold text-eggplant-950 text-xl group-hover:text-eggplant-700 transition-colors">
                      {rest.name}
                    </h3>

                    <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed font-light">
                      {rest.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-beige-100 flex items-center justify-between">
                    <div className="flex items-center text-xs text-stone-500">
                      <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-600" />
                      <span>{rest.openingTime} - {rest.closingTime}</span>
                    </div>

                    <Link
                      to={`/restaurants/${rest._id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
                    >
                      Reserve
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Owner CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-eggplant-950 via-eggplant-900 to-eggplant-800 rounded-3xl p-8 sm:p-12 text-beige-100 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-eggplant-700">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-beige-100/15 text-champagne-300 border border-beige-100/20">
              For Restaurateurs
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              List Your Venue. Elevate Every Service.
            </h2>
            <p className="text-beige-200/80 text-xs sm:text-sm leading-relaxed font-light">
              Showcase your dining ambiance with fine photography, configure customized table layouts, receive instant booking notifications, and control guest flow effortlessly.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 rounded-2xl bg-beige-100 hover:bg-white text-eggplant-950 font-bold text-xs uppercase tracking-wider shadow-md transition-all hover:scale-105 flex items-center space-x-2"
              >
                <Store className="w-4 h-4 text-eggplant-800" />
                <span>Register Venue</span>
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-beige-100 font-semibold text-xs uppercase tracking-wider border border-white/20 transition-all"
              >
                Owner Portal
              </Link>
            </div>
          </div>

          <div className="w-full md:w-auto flex flex-col gap-3.5 bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-xs text-beige-200">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-4 h-4 text-champagne-300 shrink-0" />
              <span>Stunning culinary gallery & menu showcases</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-4 h-4 text-champagne-300 shrink-0" />
              <span>Instant live reservation alerts & patron details</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-4 h-4 text-champagne-300 shrink-0" />
              <span>One-click table approval & booking management</span>
            </div>
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-4 h-4 text-champagne-300 shrink-0" />
              <span>Flexible table seating & floor plan controls</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
