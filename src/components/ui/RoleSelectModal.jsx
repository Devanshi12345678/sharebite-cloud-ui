import React from 'react';

export default function RoleSelectModal({ onSelectRole }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100 max-w-2xl w-full text-center">
        <div className="text-6xl mb-6">👋</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome to ShareBite!</h1>
        <p className="text-gray-600 mb-10 text-lg">
          Before you get started, choose how you want to use the cloud platform.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={() => onSelectRole('donor')}
            className="p-8 border-2 border-green-100 rounded-2xl hover:border-green-500 hover:bg-green-50 transition text-left group shadow-sm hover:shadow-md"
          >
            <div className="text-5xl mb-4 transform group-hover:scale-110 transition">🍲</div>
            <h3 className="font-bold text-xl text-green-800 mb-2">I want to Donate Food</h3>
            <p className="text-gray-600 text-sm">
              I have extra food from my restaurant, home, caterer, or event to share with those in need.
            </p>
          </button>

          <button
            onClick={() => onSelectRole('receiver')}
            className="p-8 border-2 border-orange-100 rounded-2xl hover:border-orange-500 hover:bg-orange-50 transition text-left group shadow-sm hover:shadow-md"
          >
            <div className="text-5xl mb-4 transform group-hover:scale-110 transition">🤲</div>
            <h3 className="font-bold text-xl text-orange-800 mb-2">I need to Receive Food</h3>
            <p className="text-gray-600 text-sm">
              I am an NGO, charity, community shelter, or individual looking for available food donations.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
