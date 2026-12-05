import React from 'react';
import { Utensils, Heart, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-beige-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-eggplant-800 flex items-center justify-center text-beige-100 shadow-sm border border-eggplant-700">
                <Utensils className="w-4 h-4 text-beige-100" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-eggplant-900">
                Table<span className="text-eggplant-600 italic ml-0.5">Spot</span>
              </span>
            </div>
            <p className="text-sm text-stone-600 max-w-sm leading-relaxed">
              An editorial multi-restaurant reservation platform. Curated dining experiences, instant table locks, and bespoke Gemini AI recommendations.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-beige-100 text-eggplant-900 border border-beige-300">
                <Sparkles className="w-3 h-3 mr-1 text-eggplant-600" /> Gemini AI Concierge
              </span>
              <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-beige-100 text-eggplant-900 border border-beige-300">
                <Zap className="w-3 h-3 mr-1 text-eggplant-600" /> 
              </span>
              <span className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-beige-100 text-eggplant-900 border border-beige-300">
                <ShieldCheck className="w-3 h-3 mr-1 text-eggplant-600" /> Zero Double-Booking Lock
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-eggplant-900 uppercase tracking-widest mb-3">Reservations</h4>
            <ul className="space-y-2 text-xs text-stone-600">
              <li><a href="/restaurants" className="hover:text-eggplant-800 transition-colors">Browse Curated Venues</a></li>
              <li><a href="/login" className="hover:text-eggplant-800 transition-colors">Restaurateur Portal</a></li>
              <li><a href="/register" className="hover:text-eggplant-800 transition-colors">Apply for Membership</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-eggplant-900 uppercase tracking-widest mb-3">Architecture</h4>
            <ul className="space-y-2 text-xs text-stone-500">
              <li>Multi-Restaurant Table Booking</li>
              <li>Restaurant Search & Availability</li>
              <li>Manage reservations in one place</li>
              <li>Discover restaurants with ease</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-beige-200 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400">
          <p>© {new Date().getFullYear()} TableSpot. SMIT Web & Mobile Application Platform.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            {/* Crafted with <Heart className="w-3 h-3 text-eggplant-600 mx-1 inline fill-eggplant-600" /> for distinguished dining */}
          </p>
        </div>
      </div>
    </footer>
  );
}
