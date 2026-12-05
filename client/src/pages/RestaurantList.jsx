import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import {
  Search,
  Users,
  MapPin,
  Clock,
  ArrowRight,
  Filter,
  Sparkles,
  Utensils
} from 'lucide-react';

export default function RestaurantList({ onOpenAI }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [partySize, setPartySize] = useState(searchParams.get('partySize') || '');

  const cuisinesList = ['All', 'Italian', 'Japanese', 'Steakhouse', 'Mexican', 'Continental', 'BBQ', 'Pasta', 'Sushi'];

  useEffect(() => {
    async function fetchRestaurants() {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (cuisine && cuisine !== 'All') params.cuisine = cuisine;
        if (city) params.city = city;
        if (partySize) params.minCapacity = partySize;

        const res = await api.get('/restaurants', { params });
        if (res.data.success) {
          setRestaurants(res.data.data);
        }
      } catch (err) {
        console.warn('Error fetching restaurants', err);
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurants();
  }, [search, cuisine, city, partySize]);

  const handleResetFilters = () => {
    setSearch('');
    setCuisine('');
    setCity('');
    setPartySize('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-eggplant-950 tracking-tight">
            Curated Dining Catalog
          </h1>
          <p className="text-xs text-stone-500 mt-1 font-light">
            Browse our distinguished culinary portfolio and reserve your table in real-time
          </p>
        </div>

        <button
          onClick={onOpenAI}
          className="self-start md:self-auto px-4 py-2.5 rounded-2xl bg-eggplant-800 text-beige-100 text-xs font-semibold uppercase tracking-wider shadow-md shadow-eggplant-900/15 hover:bg-eggplant-900 flex items-center space-x-2 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-champagne-300 animate-pulse" />
          <span>Concierge Recommendations</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4.5 rounded-3xl border border-beige-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, dishes, area..."
              className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
            />
          </div>

          {/* Cuisine Filter */}
          <div className="relative flex items-center">
            <Utensils className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs text-eggplant-950 focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40"
            >
              <option value="">All Cuisines</option>
              {cuisinesList.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Party Size Filter */}
          <div className="relative flex items-center">
            <Users className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
            <select
              value={partySize}
              onChange={(e) => setPartySize(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs text-eggplant-950 focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40"
            >
              <option value="">Any Group Size</option>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                <option key={num} value={num}>
                  {num}+ Guests
                </option>
              ))}
            </select>
          </div>

          {/* City / Reset */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 flex items-center">
              <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g. Karachi)"
                className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 bg-beige-50/40 text-eggplant-950"
              />
            </div>

            {(search || cuisine || city || partySize) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3.5 py-2.5 rounded-2xl border border-beige-300 text-xs font-semibold text-eggplant-800 hover:bg-beige-100 transition-colors shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Restaurant Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-3xl border border-beige-200 h-96 animate-pulse" />
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="bg-white rounded-3xl border border-beige-200 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-beige-100 text-eggplant-800 flex items-center justify-center mx-auto border border-beige-300">
            <Utensils className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-eggplant-950">No Venues Found</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search criteria or consult the Gemini Concierge for suggestions.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-eggplant-800 text-beige-100 text-xs font-semibold rounded-xl hover:bg-eggplant-900"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((rest) => (
            <div
              key={rest._id}
              className="bg-white rounded-3xl border border-beige-200 shadow-xs hover:shadow-lg hover:border-eggplant-400 transition-all flex flex-col overflow-hidden group"
            >
              <div className="relative h-54 overflow-hidden bg-beige-100">
                <img
                  src={rest.imageUrl}
                  alt={rest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-eggplant-950 shadow-xs flex items-center space-x-1 border border-beige-200">
                  <MapPin className="w-3 h-3 text-eggplant-700" />
                  <span>{rest.city}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {rest.cuisine.map((c, i) => (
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

                  <div className="mt-3 text-xs text-stone-400 flex items-center space-x-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-eggplant-700" />
                    <span className="truncate">{rest.address}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-beige-100 flex items-center justify-between">
                  <div className="flex items-center text-xs text-stone-500">
                    <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-600" />
                    <span>{rest.openingTime} - {rest.closingTime}</span>
                  </div>

                  <Link
                    to={`/restaurants/${rest._id}`}
                    className="px-4 py-2 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 text-xs font-semibold uppercase tracking-wider flex items-center space-x-1.5 shadow-xs transition-all hover:scale-105"
                  >
                    <span>Reserve</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
