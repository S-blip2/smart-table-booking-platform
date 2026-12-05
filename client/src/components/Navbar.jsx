import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Utensils,
  Sparkles,
  CalendarCheck,
  LayoutDashboard,
  Store,
  Grid,
  ClipboardList,
  LogOut,
  User,
  Menu,
  X
} from 'lucide-react';

export default function Navbar({ onOpenAI }) {
  const { user, isAuthenticated, isOwner, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-beige-200/80 shadow-[0_2px_15px_-3px_rgba(97,64,81,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18 py-2">
          {/* Brand Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-xl bg-eggplant-800 flex items-center justify-center text-beige-100 shadow-md shadow-eggplant-900/20 group-hover:scale-105 transition-transform border border-eggplant-700">
                <Utensils className="w-5 h-5 text-beige-100" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-eggplant-900 flex items-center">
                  Table<span className="text-eggplant-600 italic ml-0.5">Spot</span>
                </span>
                <span className="text-[9px] font-semibold tracking-widest text-[#8C725C] block -mt-1 uppercase">
                  Haute Dining & Reservations
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center ml-10 space-x-1">
              <Link
                to="/restaurants"
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                  isActive('/restaurants')
                    ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                    : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                }`}
              >
                Browse Venues
              </Link>

              {isAuthenticated && !isOwner && (
                <Link
                  to="/my-bookings"
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                    isActive('/my-bookings')
                      ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                      : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-eggplant-700" />
                  <span>My Reservations</span>
                </Link>
              )}

              {/* Owner Navigation */}
              {isAuthenticated && isOwner && (
                <>
                  <Link
                    to="/owner/dashboard"
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                      isActive('/owner/dashboard')
                        ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                        : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Overview</span>
                  </Link>
                  <Link
                    to="/owner/restaurants"
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                      isActive('/owner/restaurants')
                        ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                        : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Venues</span>
                  </Link>
                  <Link
                    to="/owner/tables"
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                      isActive('/owner/tables')
                        ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                        : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>Tables</span>
                  </Link>
                  <Link
                    to="/owner/bookings"
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                      isActive('/owner/bookings')
                        ? 'text-eggplant-900 bg-beige-100 border border-beige-300/60 shadow-xs'
                        : 'text-stone-600 hover:text-eggplant-900 hover:bg-beige-50'
                    }`}
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>Booking Queue</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Gemini AI Assistant Button */}
            <button
              onClick={onOpenAI}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-eggplant-800 to-eggplant-700 text-beige-100 hover:from-eggplant-900 hover:to-eggplant-800 border border-eggplant-600/40 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-champagne-300 animate-pulse" />
              <span className="tracking-wide">Gemini AI Concierge</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-beige-300/80">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-beige-100 border border-beige-300 flex items-center justify-center text-eggplant-800">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left leading-tight">
                    <div className="text-xs font-semibold text-eggplant-950 truncate max-w-[120px]">
                      {user.name}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-eggplant-700 bg-beige-100 px-1.5 py-0.5 rounded">
                      {user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-2 text-stone-400 hover:text-eggplant-900 hover:bg-beige-100 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-eggplant-900 hover:text-eggplant-950 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xl bg-eggplant-800 text-beige-100 hover:bg-eggplant-900 shadow-sm shadow-eggplant-900/20 transition-all"
                >
                  Reserve Access
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden space-x-2">
            <button
              onClick={onOpenAI}
              className="p-2 rounded-xl bg-beige-100 text-eggplant-800 hover:bg-beige-200"
              title="Gemini AI Assistant"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-stone-700 hover:text-eggplant-900 hover:bg-beige-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-beige-200 bg-white/95 px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/restaurants"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
          >
            Browse Venues
          </Link>

          {isAuthenticated && !isOwner && (
            <Link
              to="/my-bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
            >
              My Reservations
            </Link>
          )}

          {isAuthenticated && isOwner && (
            <>
              <Link
                to="/owner/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
              >
                Dashboard
              </Link>
              <Link
                to="/owner/restaurants"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
              >
                My Restaurants
              </Link>
              <Link
                to="/owner/tables"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
              >
                Table Management
              </Link>
              <Link
                to="/owner/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-eggplant-900 hover:bg-beige-50"
              >
                Booking Requests
              </Link>
            </>
          )}

          <div className="pt-4 border-t border-beige-200">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-eggplant-950">{user.name}</div>
                    <div className="text-xs text-stone-500 capitalize">{user.role}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-sm font-semibold text-eggplant-700 hover:text-eggplant-900"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-xs font-semibold uppercase tracking-wider border border-beige-300 rounded-xl text-eggplant-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-xs font-semibold uppercase tracking-wider bg-eggplant-800 text-beige-100 rounded-xl shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
