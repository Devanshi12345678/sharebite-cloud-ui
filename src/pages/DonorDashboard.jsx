import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import FoodCard from '../components/ui/FoodCard';
import DonationModal from '../components/ui/DonationModal';
import {
  PlusCircle,
  Clock,
  MapPin,
  Building,
  CheckCircle2,
  XCircle,
  User,
  Phone,
  Calendar,
  AlertCircle,
  Package,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DonorDashboard() {
  const { user } = useAuth();
  const {
    myDonations,
    incomingRequests,
    addDonation,
    deleteDonation,
    acceptRequest,
    rejectRequest,
  } = useFood();

  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'requests' | 'history'
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Filter items
  const activeListings = myDonations.filter((d) => d.status === 'available' || d.status === 'requested');
  const pendingRequests = incomingRequests.filter((r) => r.status === 'pending');
  const completedListings = myDonations.filter(
    (d) => d.status === 'claimed' || d.status === 'completed'
  );

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this donation post?')) {
      try {
        await deleteDonation(id);
        toast.success('Donation listing removed');
      } catch (err) {
        toast.error(err.message || 'Failed to remove listing');
      }
    }
  };

  const handleAcceptRequest = async (requestId, foodName, ngoName) => {
    setActionLoading(true);
    const toastId = toast.loading(`Accepting request from ${ngoName}...`);
    try {
      await acceptRequest(requestId);
      toast.success(`Request accepted! Food allocated to ${ngoName}.`, { id: toastId });
    } catch (err) {
      toast.error(err.message || 'Failed to accept request', { id: toastId });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async (requestId, foodName) => {
    if (!window.confirm(`Decline food request for "${foodName}"?`)) return;
    setActionLoading(true);
    const toastId = toast.loading('Declining request...');
    try {
      await rejectRequest(requestId);
      toast.success('Request declined', { id: toastId });
    } catch (err) {
      toast.error(err.message || 'Failed to decline request', { id: toastId });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 pb-20">
      
      {/* Top Banner & Action */}
      <div className="bg-gradient-to-r from-emerald-800 to-green-700 rounded-3xl p-8 md:p-10 text-white shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <span>🍲 Food Donor Portal</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Welcome, {user?.name || 'Generous Donor'}!
          </h1>
          <p className="text-emerald-100 text-sm md:text-base mt-2 max-w-xl">
            Post surplus meals, review incoming requests from verified NGOs, and track distribution in real-time.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="bg-white text-emerald-800 hover:bg-emerald-50 px-6 py-4 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center gap-2.5 whitespace-nowrap"
        >
          <PlusCircle className="w-5 h-5 text-emerald-600" />
          <span>Post Surplus Food</span>
        </button>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Listed</p>
          <p className="text-3xl font-extrabold text-gray-800 mt-1">{myDonations.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Active & Available</p>
          <p className="text-3xl font-extrabold text-emerald-700 mt-1">{activeListings.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">Pending Requests</p>
          <p className="text-3xl font-extrabold text-orange-600 mt-1">{pendingRequests.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Distributed Meals</p>
          <p className="text-3xl font-extrabold text-blue-700 mt-1">{completedListings.length}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-8 space-x-8 text-sm font-bold">
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 transition relative flex items-center gap-2 ${
            activeTab === 'listings'
              ? 'text-emerald-700 border-b-2 border-emerald-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>Active Listings</span>
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
            {activeListings.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 transition relative flex items-center gap-2 ${
            activeTab === 'requests'
              ? 'text-emerald-700 border-b-2 border-emerald-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>Incoming NGO Requests</span>
          {pendingRequests.length > 0 && (
            <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-black animate-pulse">
              {pendingRequests.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 transition relative flex items-center gap-2 ${
            activeTab === 'history'
              ? 'text-emerald-700 border-b-2 border-emerald-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <span>Claimed & Distributed</span>
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
            {completedListings.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Active Listings */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          {activeListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-5xl mb-4">🍱</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Active Food Listings</h3>
              <p className="text-gray-500 max-w-md mx-auto mb-6 text-sm">
                You do not have any surplus food listed for pickup right now.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition shadow"
              >
                Post Surplus Food
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeListings.map((food) => (
                <FoodCard
                  key={food.donationId || food.id}
                  food={food}
                  isDonorView={true}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Incoming Requests from NGOs */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {incomingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-5xl mb-4">📥</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Incoming Requests Yet</h3>
              <p className="text-gray-500 max-w-md mx-auto text-sm">
                When local charities and NGOs request your posted food items, their requests will appear here for your review and approval.
              </p>
            </div>
          ) : (
            incomingRequests.map((req) => (
              <div
                key={req.requestId || req.id}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
                      {req.foodName}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        req.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      Status: {req.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    Request from: <span className="text-emerald-800">{req.ngoOrg || req.ngoName}</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>Contact Person: {req.ngoName}</span>
                    </div>
                    {req.ngoPhone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>Phone: {req.ngoPhone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 col-span-1 sm:col-span-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>Requested on: {new Date(req.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {req.pickupNotes && (
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs text-gray-700">
                      <strong>Pickup Notes:</strong> {req.pickupNotes}
                    </div>
                  )}
                </div>

                {/* Accept / Decline Action Buttons */}
                <div className="flex md:flex-col gap-2 w-full md:w-auto">
                  {req.status === 'pending' ? (
                    <>
                      <button
                        onClick={() => handleAcceptRequest(req.requestId || req.id, req.foodName, req.ngoOrg || req.ngoName)}
                        disabled={actionLoading}
                        className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Accept Request</span>
                      </button>
                      <button
                        onClick={() => handleRejectRequest(req.requestId || req.id, req.foodName)}
                        disabled={actionLoading}
                        className="flex-1 md:flex-none bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Decline</span>
                      </button>
                    </>
                  ) : req.status === 'accepted' ? (
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Accepted ({req.collectionStatus || 'Awaiting Pickup'})</span>
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Declined</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Claimed & Distributed History */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {completedListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-5xl mb-4">🤝</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Distributed Donations Yet</h3>
              <p className="text-gray-500 max-w-md mx-auto text-sm">
                When NGOs accept and pick up your surplus donations, their full distribution history will be logged here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedListings.map((food) => (
                <FoodCard
                  key={food.donationId || food.id}
                  food={food}
                  isDonorView={true}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal for creating new donation */}
      <DonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onPostCreated={addDonation}
      />
    </div>
  );
}
