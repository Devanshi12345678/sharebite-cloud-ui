import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import { User, Phone, MapPin, Mail, Save, Edit3, Building, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, role, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    organization: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        organization: user.organization || '',
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="text-5xl mb-4">👤</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Active Session</h2>
        <p className="text-gray-500 text-sm mb-6">
          Please sign in to view and customize your account profile.
        </p>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const toastId = toast.loading('Updating cloud profile...');
    try {
      await updateProfile(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully!', { id: toastId });
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.', { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4 pb-20">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        
        {/* Header Visual */}
        <div className="bg-gradient-to-r from-emerald-800 to-green-700 p-8 text-white relative">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white text-emerald-900 font-extrabold text-2xl flex items-center justify-center shadow-lg border-2 border-white/50">
              {(user.name || user.email).slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold">{user.name}</h1>
                <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {role === 'receiver' ? 'NGO' : role}
                </span>
              </div>
              <p className="text-emerald-100 text-sm flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Account Details</h2>
              <p className="text-xs text-gray-500">Contact information used for food donations, pickups, and notifications</p>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Details'}</span>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5 text-left">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Full Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border rounded-xl bg-gray-50 disabled:bg-gray-100 disabled:text-gray-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Organization / Charity Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                placeholder="e.g. Asha Children Foundation or Independent Donor"
                className="w-full px-4 py-2.5 text-sm border rounded-xl bg-gray-50 disabled:bg-gray-100 disabled:text-gray-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Phone Number</label>
              <input
                type="tel"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 text-sm border rounded-xl bg-gray-50 disabled:bg-gray-100 disabled:text-gray-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Default Pickup / Dispatch Address</label>
              <textarea
                rows={2}
                disabled={!isEditing}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Full street address and landmark"
                className="w-full px-4 py-2 text-sm border rounded-xl bg-gray-50 disabled:bg-gray-100 disabled:text-gray-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {isEditing && (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition shadow flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving Changes...' : 'Save Profile Details'}</span>
                </button>
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}
