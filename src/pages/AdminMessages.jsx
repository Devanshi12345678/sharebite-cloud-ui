import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import { Mail, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminMessages() {
  const { isAdmin, switchRole } = useAuth();
  const { messages, removeMessage } = useFood();

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center px-4">
        <div className="text-6xl mb-4">🛑</div>
        <h1 className="text-3xl font-extrabold text-red-600 mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">This area is restricted to administrators.</p>
        <button
          onClick={() => switchRole('admin')}
          className="bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl hover:bg-emerald-800 transition shadow"
        >
          Switch to Admin Role
        </button>
      </div>
    );
  }

  const handleDelete = (id) => {
    if (window.confirm('Permanently delete this message?')) {
      removeMessage(id);
      toast.success('Message deleted');
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-6 pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Inquiry Messages</h1>
          <p className="text-sm text-gray-500 mt-1">
            Questions, feedback, and partnership requests submitted from Contact Us.
          </p>
        </div>
        <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full border border-emerald-200">
          {messages.length} Messages
        </span>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center border border-gray-200 shadow-sm">
          <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 text-lg font-bold">Your inbox is clean</p>
          <p className="text-gray-400 text-sm mt-1">No contact inquiries have been received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg text-emerald-800">{msg.name}</h3>
                  <p className="text-xs text-blue-600 font-medium">{msg.email}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(msg.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <p className="text-gray-700 bg-gray-50/80 p-4 rounded-xl border border-gray-100 my-4 text-sm leading-relaxed">
                {msg.message}
              </p>

              <div className="flex justify-end">
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 font-bold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Message</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
