import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Utensils, Lock, Mail, User, Phone, Store, AlertCircle, ArrowRight } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const newUser = await register({ name, email, phone, password, role });
      if (newUser.role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/restaurants');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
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
            Create Your Account
          </h2>
          <p className="text-xs text-stone-500 mt-1.5 font-light">
            Join TableSpot as a dining guest or list your restaurant
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-beige-200 shadow-sm space-y-5">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-2">
                Join TableSpot As:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center space-x-3 transition-all ${
                    role === 'customer'
                      ? 'border-eggplant-800 bg-beige-100 text-eggplant-950 font-bold ring-2 ring-eggplant-700/20'
                      : 'border-beige-200 hover:border-beige-300 text-stone-600 bg-white'
                  }`}
                >
                  <User className={`w-4 h-4 ${role === 'customer' ? 'text-eggplant-800' : 'text-stone-400'}`} />
                  <div>
                    <div className="text-xs font-bold">Guest Diner</div>
                    <div className="text-[10px] text-stone-400 font-normal">Reserve tables</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('owner')}
                  className={`p-3.5 rounded-2xl border text-left flex items-center space-x-3 transition-all ${
                    role === 'owner'
                      ? 'border-eggplant-800 bg-beige-100 text-eggplant-950 font-bold ring-2 ring-eggplant-700/20'
                      : 'border-beige-200 hover:border-beige-300 text-stone-600 bg-white'
                  }`}
                >
                  <Store className={`w-4 h-4 ${role === 'owner' ? 'text-eggplant-800' : 'text-stone-400'}`} />
                  <div>
                    <div className="text-xs font-bold">Restaurateur</div>
                    <div className="text-[10px] text-stone-400 font-normal">Manage venues</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-eggplant-900 uppercase tracking-widest mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-beige-300 text-xs focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-transparent bg-beige-50/40 text-eggplant-950"
                />
              </div>
            </div>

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
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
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
                  placeholder="At least 6 characters"
                  minLength={6}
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
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-5 border-t border-beige-100 text-center text-xs text-stone-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-eggplant-800 hover:text-eggplant-950 underline underline-offset-2">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
