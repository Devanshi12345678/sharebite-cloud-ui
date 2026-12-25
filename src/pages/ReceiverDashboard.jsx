import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import FoodCard from '../components/ui/FoodCard';
import ClaimModal from '../components/ui/ClaimModal';
import Modal from '../components/common/Modal';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Building,
  User,
  Package,
  Calendar,
  Truck,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const { donations, myRequests, submitRequest, updateRequestProgress } = useFood();

  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'my-claims'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedFoodForClaim, setSelectedFoodForClaim] = useState(null);
  const [viewDetailsFood, setViewDetailsFood] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const categories = ['All', 'Cooked Meal', 'Fresh Produce', 'Packaged Food', 'Beverages', 'Other'];

  const availableDonations = donations.filter(
    (d) => d.status === 'available' || d.status === 'requested'
  );

  const filteredDonations = availableDonations.filter((item) => {
    const itemCat = item.category || item.foodType || '';
    const matchesCategory = selectedCategory === 'All' || itemCat.toLowerCase() === selectedCategory.toLowerCase();
    const itemName = item.foodName || '';
    const itemAddress = item.address || item.pickupAddress || '';
    const matchesSearch =
      itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      itemAddress.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Check if this NGO has already requested a food item
  const hasRequested = (donationId) => {
    return myRequests.some(
      (r) => r.donationId === donationId && r.status !== 'rejected' && r.status !== 'cancelled'
    );
  };

  const handleUpdateProgress = async (requestId, collectionStatus, isComplete = false) => {
    setActionLoading(true);
    const toastId = toast.loading('Updating distribution progress...');
    try {
      await updateRequestProgress(requestId, {
        collectionStatus,
        status: isComplete ? 'completed' : undefined,
      });
      toast.success(
        isComplete
          ? 'Distribution confirmed! Thank you for feeding beneficiaries.'
          : `Food status updated to: ${collectionStatus.replace('_', ' ')}`,
        { id: toastId }
      );
    } catch (err) {
      toast.error(err.message || 'Failed to update progress', { id: toastId });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 pb-20">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-orange-700 to-amber-600 rounded-3xl p-8 md:p-10 text-white shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <span>🤲 NGO & Recipient Organization Directory</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Surplus Food Directory
          </h1>
          <p className="text-orange-100 text-sm md:text-base mt-2 max-w-xl">
            Locate verified surplus food from local donors and restaurants, request meals for your shelter, and log distribution progress.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-black/20 p-1.5 rounded-2xl border border-white/20">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition ${
              activeTab === 'browse'
                ? 'bg-white text-orange-900 shadow'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Available Food ({availableDonations.length})
          </button>
          <button
            onClick={() => setActiveTab('my-claims')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-1.5 ${
              activeTab === 'my-claims'
                ? 'bg-white text-orange-900 shadow'
                : 'text-white hover:bg-white/10'
            }`}
          >
            <span>My Requests</span>
            <span className="bg-orange-900/40 text-white px-2 py-0.5 rounded-full text-xs">
              {myRequests.length}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'browse' ? (
        <>
          {/* Search & Category Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search food, catering, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-xl text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-orange-600 text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>

          {/* Food Cards Grid */}
          {filteredDonations.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Matching Food Listings</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                No surplus food currently matches your filters. Try selecting "All" or adjusting your search keyword.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDonations.map((food) => {
                const requestedAlready = hasRequested(food.donationId || food.id);
                return (
                  <FoodCard
                    key={food.donationId || food.id}
                    food={food}
                    isRequested={requestedAlready}
                    onClaim={(item) => setSelectedFoodForClaim(item)}
                    onViewDetails={(item) => setViewDetailsFood(item)}
                  />
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Tab 2: My NGO Requests & Distribution Progress Tracker */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Your Organization's Food Requests</h2>
            <span className="text-xs font-mono text-gray-500">{myRequests.length} requests logged</span>
          </div>

          {myRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
              <div className="text-5xl mb-4">📦</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Requests Submitted Yet</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
                You haven't requested any food donations yet. Browse available surplus food in the directory to request meals for your beneficiaries!
              </p>
              <button
                onClick={() => setActiveTab('browse')}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow"
              >
                Browse Available Meals
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRequests.map((req) => (
                <div
                  key={req.requestId || req.id}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider bg-orange-50 text-orange-800 px-3 py-1 rounded-full border border-orange-200">
                        {req.foodName}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full capitalize ${
                          req.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : req.status === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {req.status}
                      </span>
                      {req.collectionStatus && (
                        <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                          Collection: {req.collectionStatus.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      Donor: <span className="text-emerald-800">{req.donorName}</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600">
                      {req.donorPhone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          <span>Donor Phone: {req.donorPhone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>Requested: {new Date(req.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    {req.pickupNotes && (
                      <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <strong>Your Pickup Notes:</strong> {req.pickupNotes}
                      </p>
                    )}
                  </div>

                  {/* Progress Update Actions for NGO */}
                  <div className="flex flex-col gap-2 w-full md:w-auto">
                    {req.status === 'pending' && (
                      <span className="text-xs text-amber-700 font-bold bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl text-center">
                        ⏳ Awaiting Donor Decision
                      </span>
                    )}

                    {req.status === 'accepted' && (
                      <div className="space-y-2">
                        {req.collectionStatus !== 'picked_up' && (
                          <button
                            onClick={() => handleUpdateProgress(req.requestId || req.id, 'picked_up')}
                            disabled={actionLoading}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center justify-center gap-1.5"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Mark as Picked Up</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateProgress(req.requestId || req.id, 'distributed', true)}
                          disabled={actionLoading}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-4 h-4" />
                          <span>Confirm Distributed to Shelters</span>
                        </button>
                      </div>
                    )}

                    {req.status === 'completed' && (
                      <span className="text-xs text-blue-700 font-bold bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-center flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>Successfully Distributed</span>
                      </span>
                    )}

                    {req.status === 'rejected' && (
                      <span className="text-xs text-red-600 font-semibold bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl text-center">
                        Declined by donor
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Claim / Request Modal */}
      <ClaimModal
        isOpen={!!selectedFoodForClaim}
        onClose={() => setSelectedFoodForClaim(null)}
        food={selectedFoodForClaim}
        onConfirmClaim={submitRequest}
      />

      {/* View Full Donation Details Modal */}
      {viewDetailsFood && (
        <Modal
          isOpen={!!viewDetailsFood}
          onClose={() => setViewDetailsFood(null)}
          title={viewDetailsFood.foodName}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4 text-left">
            <div className="h-48 w-full rounded-2xl overflow-hidden bg-gray-100 border">
              <img
                src={viewDetailsFood.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
                {viewDetailsFood.category || viewDetailsFood.foodType}
              </span>
              <span className="text-xs font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                Portions: {viewDetailsFood.quantity}
              </span>
            </div>

            {viewDetailsFood.description && (
              <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 text-xs text-gray-700">
                <p className="font-bold text-gray-900 mb-1">Description & Handling:</p>
                <p>{viewDetailsFood.description}</p>
              </div>
            )}

            <div className="space-y-2 text-xs text-gray-600 bg-emerald-50/40 p-4 rounded-xl border border-emerald-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span><strong>Pickup Address:</strong> {viewDetailsFood.address || viewDetailsFood.pickupAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span><strong>Pickup Window:</strong> {viewDetailsFood.pickupTime || 'Today'}</span>
              </div>
              {viewDetailsFood.expiryDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                  <span><strong>Expiry / Best Before:</strong> {new Date(viewDetailsFood.expiryDate).toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span><strong>Donor Contact:</strong> {viewDetailsFood.donorName} ({viewDetailsFood.phoneNumber || 'Contact upon request'})</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setViewDetailsFood(null)}
                className="w-1/2 py-2.5 px-4 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition text-sm"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewDetailsFood;
                  setViewDetailsFood(null);
                  setSelectedFoodForClaim(target);
                }}
                disabled={hasRequested(viewDetailsFood.donationId || viewDetailsFood.id)}
                className="w-1/2 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white font-bold transition text-sm shadow"
              >
                {hasRequested(viewDetailsFood.donationId || viewDetailsFood.id) ? 'Already Requested' : 'Request This Food'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
