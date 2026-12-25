import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Building, Phone, User, Calendar, MapPin, Clock } from 'lucide-react';

export default function ClaimModal({ isOpen, onClose, food, onConfirmClaim }) {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    orgName: '',
    phone: '',
    pickupNotes: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        orgName: user.organization || user.name || '',
        phone: user.phone || '',
        pickupNotes: '',
      });
    }
  }, [user, isOpen]);

  if (!food) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error('Please provide contact person name and phone number.');
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading('Submitting request to donor...');
    try {
      await onConfirmClaim({
        donationId: food.donationId || food.id,
        orgName: formData.orgName,
        phone: formData.phone,
        pickupNotes: formData.pickupNotes,
      });
      toast.success(`Request submitted for "${food.foodName}"!`, { id: toastId });
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to submit request.', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Request Food Donation" maxWidth="max-w-lg">
      <div className="mb-4 bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3">
        <div className="w-14 h-14 rounded-xl bg-white overflow-hidden flex-shrink-0 border border-emerald-200">
          <img
            src={food.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-left">
          <h4 className="font-bold text-gray-900 text-sm">{food.foodName}</h4>
          <p className="text-xs text-emerald-800 font-medium">Quantity: {food.quantity} • Donor: {food.donorName}</p>
          <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-gray-400" /> {food.address || food.pickupAddress}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Organization / Charity Name *</label>
          <div className="relative">
            <Building className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={formData.orgName}
              onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="e.g. Asha Children Foundation"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Contact Person Name *</label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Full name of representative"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Direct Phone Number *</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="+91 98111 22233"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Pickup Coordination & Beneficiary Notes</label>
          <textarea
            rows={2}
            value={formData.pickupNotes}
            onChange={(e) => setFormData({ ...formData, pickupNotes: e.target.value })}
            className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="e.g. Volunteer van will arrive by 6:00 PM for community shelter distribution."
          />
        </div>

        <div className="pt-3 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-1/2 py-2.5 px-4 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="w-1/2 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold transition text-sm shadow-md"
          >
            {submitting ? 'Submitting...' : 'Submit Food Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
