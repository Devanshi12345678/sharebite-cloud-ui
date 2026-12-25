import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './context/AuthContext';
import { FoodProvider } from './context/FoodContext';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import Home from './pages/Home';
import About from './pages/About';
import HowItWorks from './pages/HowItWorks';
import FAQ from './pages/FAQ';
import ContactUs from './pages/ContactUs';
import DonorDashboard from './pages/DonorDashboard';
import ReceiverDashboard from './pages/ReceiverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile';
import Login from './pages/Login';

import './App.css';

function MainLayout() {
  const { user, role, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fdf8f0]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-emerald-900 font-bold text-sm">Connecting to ShareBite Cloud...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="sb-page flex-1">
        <div className="sb-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<ContactUs />} />
            
            <Route path="/login" element={!user ? <Login /> : <Navigate to={role === 'donor' ? '/donor' : role === 'admin' ? '/admin' : '/receiver'} replace />} />
            <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" replace />} />

            {/* Donor Portal */}
            <Route
              path="/donor"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : role === 'ngo' || role === 'receiver' ? (
                  <Navigate to="/receiver" replace />
                ) : (
                  <DonorDashboard />
                )
              }
            />

            {/* Receiver / NGO Portal */}
            <Route
              path="/receiver"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : role === 'donor' ? (
                  <Navigate to="/donor" replace />
                ) : (
                  <ReceiverDashboard />
                )
              }
            />

            {/* Admin Portal */}
            <Route
              path="/admin"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : role !== 'admin' ? (
                  <Navigate to="/" replace />
                ) : (
                  <AdminDashboard />
                )
              }
            />
            <Route
              path="/users"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : role !== 'admin' ? (
                  <Navigate to="/" replace />
                ) : (
                  <AdminUsers />
                )
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      <Footer />
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <FoodProvider>
          <MainLayout />
        </FoodProvider>
      </AuthProvider>
    </Router>
  );
}
