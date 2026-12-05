import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Utensils, Lock, Mail, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else if (loggedInUser.role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/restaurants');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-14 bg-beige-50">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-eggplant-800 text-beige-100 flex items-center justify-center mx-auto shadow-md shadow-eggplant-900/20 mb-4 border border-eggplant-700">
            <Utensils className="w-6 h-6 text-beige-100" />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-eggplant-950 tracking-tight">
            Sign In to TableSpot
          </h2>
          <p className="text-xs text-stone-500 mt-1.5 font-light">
            Access your dining reservations or manage restaurant tables
          </p>
        </div>

        {/* Demo Account Pills */}
        <div className="bg-beige-100 border border-beige-300 rounded-3xl p-4 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-eggplant-900 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-eggplant-700" />
            <span>Demonstration Access (Autofill):</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => fillCredentials('owner@tablespot.com', 'Password123!')}
              className="px-3 py-2 bg-white border border-beige-300 hover:border-eggplant-600 rounded-xl text-left text-eggplant-950 font-medium transition-all shadow-2xs group"
            >
              <div className="font-semibold text-eggplant-900 group-hover:text-eggplant-700">👨‍🍳 Restaurant Owner</div>
              <div className="text-[10px] text-stone-400 mt-0.5 truncate">owner@tablespot.com</div>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('customer@example.com', 'Password123!')}
              className="px-3 py-2 bg-white border border-beige-300 hover:border-eggplant-600 rounded-xl text-left text-eggplant-950 font-medium transition-all shadow-2xs group"
            >
              <div className="font-semibold text-eggplant-900 group-hover:text-eggplant-700">🍽️ Guest Diner</div>
              <div className="text-[10px] text-stone-400 mt-0.5 truncate">customer@example.com</div>
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-beige-200 shadow-sm space-y-5">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-transparent bg-beige-50/40 text-eggplant-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-transparent bg-beige-50/40 text-eggplant-950"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-eggplant-800 hover:bg-eggplant-900 text-beige-100 font-semibold text-xs uppercase tracking-wider shadow-md shadow-eggplant-900/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-beige-100 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-5 border-t border-beige-100 text-center text-xs text-stone-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-eggplant-800 hover:text-eggplant-950 underline underline-offset-2">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
