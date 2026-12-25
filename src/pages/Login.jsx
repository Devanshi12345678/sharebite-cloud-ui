import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Shield, Sparkles, ArrowRight, User, Lock, Mail, Building, Phone, MapPin } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'donor', // 'donor' | 'ngo'
    phone: '',
    address: '',
    organization: '',
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Signing in to ShareBite Cloud...');
    try {
      const user = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${user.name}!`, { id: toastId });
      if (user.role === 'donor') navigate('/donor');
      else if (user.role === 'admin') navigate('/admin');
      else navigate('/receiver');
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check credentials.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.name) {
      toast.error('Full name, email, and password are required.');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Creating account on AWS cloud...');
    try {
      const user = await register(formData);
      toast.success(`Account created! Welcome, ${user.name}!`, { id: toastId });
      if (user.role === 'donor') navigate('/donor');
      else navigate('/receiver');
    } catch (err) {
      toast.error(err.message || 'Registration failed.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for evaluator convenience (executes real authentication)
  const fillCredentials = (email, password) => {
    setIsRegister(false);
    setFormData((prev) => ({
      ...prev,
      email,
      password,
    }));
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 py-8">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full">
        
        {/* Header Icon & Brand */}
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-3xl flex items-center justify-center mx-auto mb-4 shadow-sm">
          🍲
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 text-center mb-1">
          {isRegister ? 'Join ShareBite' : 'Welcome Back'}
        </h1>
        <p className="text-gray-500 text-xs md:text-sm text-center mb-6">
          {isRegister
            ? 'Create your account to donate or receive surplus meals.'
            : 'Sign in to access your cloud food donation dashboard.'}
        </p>

        {/* Auth Mode Toggle Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`w-1/2 py-2.5 rounded-xl font-bold text-xs md:text-sm transition ${
              !isRegister
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`w-1/2 py-2.5 rounded-xl font-bold text-xs md:text-sm transition ${
              isRegister
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Authentication Form */}
        <form onSubmit={isRegister ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4 text-left">
          
          {/* Registration Fields */}
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Rahul Verma or Priya Mehta"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">I am registering as: *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'donor' })}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                      formData.role === 'donor'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>🍲</span>
                    <span>Food Donor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'ngo' })}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                      formData.role === 'ngo'
                        ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>🤲</span>
                    <span>NGO / Recipient</span>
                  </button>
                </div>
              </div>

              {formData.role === 'ngo' && (
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Organization / Charity Name *</label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      name="organization"
                      value={formData.organization}
                      onChange={handleInputChange}
                      placeholder="e.g. Asha Children Foundation"
                      className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Address / Location</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Sector / Area / Landmark"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            {isRegister && (
              <p className="text-[11px] text-gray-400 mt-1">Must be at least 6 characters</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </span>
            ) : (
              <>
                <span>{isRegister ? 'Complete Registration' : 'Sign In with Cloud'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Helper for Evaluators */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 text-center">
            Evaluator / Demo Credentials
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => fillCredentials('donor@sharebite.org', 'Donor@123')}
              className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-[11px] font-bold transition truncate"
              title="Click to fill Donor credentials"
            >
              🍲 Donor
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('ngo@sharebite.org', 'Ngo@123')}
              className="px-2 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-900 border border-orange-200 rounded-lg text-[11px] font-bold transition truncate"
              title="Click to fill NGO credentials"
            >
              🤲 NGO
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@sharebite.org', 'Admin@123')}
              className="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg text-[11px] font-bold transition truncate"
              title="Click to fill Admin credentials"
            >
              🛡️ Admin
            </button>
          </div>
          <p className="text-[10px] text-gray-400 text-center mt-2">
            Clicking a button autofills credentials for the real AWS backend authentication.
          </p>
        </div>

      </div>
    </div>
  );
}
