import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import { api } from '../services/api';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import {
  Trash2,
  Eye,
  RefreshCw,
  Activity,
  Layers,
  Users,
  Utensils,
  CheckCircle2,
  Clock,
  Shield,
  FileText,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const { donations, stats, fetchData, loading, deleteDonation } = useFood();

  const [activeLedgerTab, setActiveLedgerTab] = useState('donations'); // 'donations' | 'requests'
  const [requestsList, setRequestsList] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [inspectDonation, setInspectDonation] = useState(null);

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center px-4">
        <div className="text-6xl mb-4">🛑</div>
        <h1 className="text-3xl font-extrabold text-red-600 mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">
          This portal is restricted to platform administrators. Please sign in with administrator credentials.
        </p>
      </div>
    );
  }

  // Fetch all requests when requests tab is selected
  const loadRequests = async () => {
    setActiveLedgerTab('requests');
    setLoadingRequests(true);
    try {
      const data = await api.getAdminRequests();
      setRequestsList(data);
    } catch (err) {
      toast.error('Failed to load global requests ledger');
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleDeleteDonation = async (id, foodName) => {
    if (window.confirm(`Permanently remove donation post "${foodName}"?`)) {
      try {
        await api.deleteAdminDonation(id);
        toast.success('Donation deleted by administrator');
        fetchData();
      } catch (err) {
        toast.error(err.message || 'Failed to delete donation');
      }
    }
  };

  // Safe category distribution
  const categoryStats = stats?.categoryDistribution || {};

  return (
    <div className="max-w-7xl mx-auto mt-6 pb-20">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-emerald-950 rounded-3xl p-8 text-white shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Platform Administration & Analytics</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Cloud Operations Center</h1>
          <p className="text-gray-300 text-sm mt-1">
            Global monitoring of food donations, NGO allocations, users, and serverless infrastructure.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Cloud Feed</span>
        </button>
      </div>

      {/* Primary Cloud Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">Total Listed</p>
          <p className="text-2xl font-black text-gray-800 mt-1">{stats?.totalDonations || donations.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase">Available</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{stats?.availableDonations || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-orange-600 uppercase">Allocated / Claimed</p>
          <p className="text-2xl font-black text-orange-700 mt-1">{stats?.claimedDonations || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-blue-600 uppercase">Distributed</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{stats?.completedDonations || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-purple-600 uppercase">Active Donors</p>
          <p className="text-2xl font-black text-purple-700 mt-1">{stats?.activeDonors || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-indigo-600 uppercase">Active NGOs</p>
          <p className="text-2xl font-black text-indigo-700 mt-1">{stats?.activeNgos || 0}</p>
        </div>
      </div>

      {/* Analytics Breakdown Card: Categories & Distribution */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-8">
        <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-600" />
          <span>Food Category Breakdown</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {['Cooked Meal', 'Fresh Produce', 'Packaged Food', 'Beverages', 'Other'].map((cat) => (
            <div key={cat} className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
              <p className="text-xs text-gray-500 font-semibold">{cat}</p>
              <p className="text-xl font-extrabold text-emerald-800 mt-1">
                {categoryStats[cat] || 0}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">items posted</p>
            </div>
          ))}
        </div>
      </div>

      {/* CloudWatch Monitoring Helper Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white mb-8 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-emerald-300">AWS CloudWatch Logging Active</h4>
            <p className="text-xs text-gray-300 mt-0.5 max-w-2xl">
              Lambda execution logs, API Gateway invocations, and error telemetry are continuously dispatched to AWS CloudWatch Log Group <code className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400 font-mono text-[11px]">/aws/lambda/sharebite-api</code>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-xl">
            Log Stream: Real-Time
          </span>
        </div>
      </div>

      {/* Ledger Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-6 space-x-6 text-sm font-bold">
        <button
          onClick={() => setActiveLedgerTab('donations')}
          className={`pb-3 transition ${
            activeLedgerTab === 'donations'
              ? 'text-emerald-700 border-b-2 border-emerald-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          All Donations Ledger ({donations.length})
        </button>

        <button
          onClick={loadRequests}
          className={`pb-3 transition ${
            activeLedgerTab === 'requests'
              ? 'text-emerald-700 border-b-2 border-emerald-600 font-extrabold'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          All Requests Ledger
        </button>
      </div>

      {/* Ledger Table 1: Donations */}
      {activeLedgerTab === 'donations' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase font-bold">
                  <th className="p-4">Food Item & Donor</th>
                  <th className="p-4">Category & Qty</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Location</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {donations.map((item) => (
                  <tr key={item.donationId || item.id} className="hover:bg-gray-50 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
                          alt=""
                          className="w-10 h-10 object-cover rounded-xl border"
                        />
                        <div>
                          <p className="font-bold text-gray-900">{item.foodName}</p>
                          <p className="text-xs text-gray-500">{item.donorName} ({item.donorEmail})</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-800 text-xs">{item.category || item.foodType}</p>
                      <p className="text-xs text-gray-500">{item.quantity}</p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          item.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'claimed'
                            ? 'bg-orange-100 text-orange-800'
                            : item.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-600 max-w-xs truncate">
                      {item.address || item.pickupAddress}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setInspectDonation(item)}
                          className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                          title="Inspect Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDonation(item.donationId || item.id, item.foodName)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                          title="Delete Inappropriate Post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Ledger Table 2: Requests */
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase font-bold">
                  <th className="p-4">Request ID & Food</th>
                  <th className="p-4">Requesting NGO</th>
                  <th className="p-4">Donor</th>
                  <th className="p-4">Status & Progress</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requestsList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      {loadingRequests ? 'Loading requests ledger from DynamoDB...' : 'No donation requests found in database.'}
                    </td>
                  </tr>
                ) : (
                  requestsList.map((req) => (
                    <tr key={req.requestId || req.id} className="hover:bg-gray-50 transition">
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{req.foodName}</p>
                        <p className="text-[11px] font-mono text-gray-400">{req.requestId || req.id}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-gray-800">{req.ngoOrg || req.ngoName}</p>
                        <p className="text-xs text-gray-500">{req.ngoEmail}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-gray-800">{req.donorName}</p>
                        <p className="text-xs text-gray-500">{req.donorEmail}</p>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${
                            req.status === 'accepted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : req.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {req.status}
                        </span>
                        {req.collectionStatus && (
                          <p className="text-[10px] text-gray-500 mt-0.5">{req.collectionStatus.replace('_', ' ')}</p>
                        )}
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspection Modal */}
      {inspectDonation && (
        <Modal
          isOpen={!!inspectDonation}
          onClose={() => setInspectDonation(null)}
          title={`Donation Record: ${inspectDonation.foodName}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4 text-left text-xs">
            <div className="h-44 w-full rounded-xl overflow-hidden border">
              <img
                src={inspectDonation.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border space-y-1.5">
              <p><strong>Donation ID:</strong> <span className="font-mono">{inspectDonation.donationId || inspectDonation.id}</span></p>
              <p><strong>Donor Name:</strong> {inspectDonation.donorName} ({inspectDonation.donorEmail})</p>
              <p><strong>Category:</strong> {inspectDonation.category || inspectDonation.foodType}</p>
              <p><strong>Quantity:</strong> {inspectDonation.quantity}</p>
              <p><strong>Address:</strong> {inspectDonation.address || inspectDonation.pickupAddress}</p>
              <p><strong>Status:</strong> {inspectDonation.status}</p>
              <p><strong>Preparation Date:</strong> {new Date(inspectDonation.preparationDate || inspectDonation.createdAt).toLocaleString()}</p>
              {inspectDonation.expiryDate && (
                <p><strong>Expiry Date:</strong> {new Date(inspectDonation.expiryDate).toLocaleString()}</p>
              )}
              {inspectDonation.imageKey && (
                <p><strong>S3 Object Key:</strong> <span className="font-mono text-[11px] text-emerald-800">{inspectDonation.imageKey}</span></p>
              )}
            </div>
            <button
              onClick={() => setInspectDonation(null)}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-gray-700 transition"
            >
              Close Record
            </button>
          </div>
        </Modal>
      )}

    </div>
  );
}
