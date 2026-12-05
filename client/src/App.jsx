import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIAssistantModal from './components/AIAssistantModal';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetail from './pages/RestaurantDetail';
import CustomerBookings from './pages/CustomerBookings';

import OwnerDashboard from './pages/owner/OwnerDashboard';
import MyRestaurants from './pages/owner/MyRestaurants';
import TableManagement from './pages/owner/TableManagement';
import BookingRequests from './pages/owner/BookingRequests';

export default function App() {
  const [isAIOpen, setIsAIOpen] = useState(false);

  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar onOpenAI={() => setIsAIOpen(true)} />

            <main className="flex-1">
              <Routes>
                {/* Public / Customer Routes */}
                <Route path="/" element={<Home onOpenAI={() => setIsAIOpen(true)} />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/restaurants"
                  element={<RestaurantList onOpenAI={() => setIsAIOpen(true)} />}
                />
                <Route path="/restaurants/:id" element={<RestaurantDetail />} />

                {/* Customer Private Routes */}
                <Route
                  path="/my-bookings"
                  element={
                    <ProtectedRoute allowedRoles={['customer', 'admin']}>
                      <CustomerBookings />
                    </ProtectedRoute>
                  }
                />

                {/* Owner Private Routes */}
                <Route
                  path="/owner/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/restaurants"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <MyRestaurants />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/tables"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <TableManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <BookingRequests />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />

            {/* Global Gemini AI Assistant Modal */}
            <AIAssistantModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}
