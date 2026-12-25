import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import Badge from '../components/common/Badge';
import { Search, ShieldAlert, ShieldCheck, UserX, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const { isAdmin } = useAuth();
  const { users, toggleUserBan } = useFood();
  const [searchTerm, setSearchTerm] = useState('');

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center px-4">
        <div className="text-6xl mb-4">🛑</div>
        <h1 className="text-3xl font-extrabold text-red-600 mb-2">Admin Only</h1>
        <p className="text-gray-600 mb-6">
          You must be an administrator to manage registered user accounts.
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const name = u.name || '';
    const email = u.email || '';
    const role = u.role || '';
    const q = searchTerm.toLowerCase();
    return name.toLowerCase().includes(q) || email.toLowerCase().includes(q) || role.toLowerCase().includes(q);
  });

  const handleToggleStatus = async (user) => {
    const isSuspended = user.isBlacklisted || user.status === 'suspended';
    const action = isSuspended ? 'unban' : 'suspend';
    if (window.confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      try {
        await toggleUserBan(user.userId || user.id, isSuspended);
        toast.success(`User ${user.name} ${isSuspended ? 'reactivated' : 'suspended'}`);
      } catch (err) {
        toast.error(err.message || 'Failed to update user status');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor registered platform donors, NGOs, and access permissions in Amazon DynamoDB.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs uppercase font-bold">
                <th className="p-4">User Details</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Organization / Contact</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSuspended = u.isBlacklisted || u.status === 'suspended';
                  return (
                    <tr key={u.userId || u.id} className="hover:bg-gray-50 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xs">
                            {(u.name || u.email || 'U').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{u.name}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : u.role === 'ngo' || u.role === 'receiver'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {u.role === 'receiver' ? 'NGO' : u.role}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-gray-600">
                        <p className="font-semibold text-gray-800">{u.organization || 'Individual Donor'}</p>
                        <p className="text-gray-400">{u.phone || 'No phone provided'}</p>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            isSuspended
                              ? 'bg-red-100 text-red-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {u.role !== 'admin' ? (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition flex items-center gap-1.5 mx-auto ${
                              isSuspended
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                            }`}
                          >
                            {isSuspended ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Reactivate</span>
                              </>
                            ) : (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspend</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400 font-mono">Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
