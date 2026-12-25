import React from 'react';
import { Utensils, Handshake, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HowItWorks() {
  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-20 text-center">
      <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 mb-6">How ShareBite Works</h1>
      <p className="text-xl text-gray-600 mb-16 max-w-2xl mx-auto">
        We have streamlined food donation into three simple steps to turn surplus catering into community meals.
      </p>

      {/* The Steps Container */}
      <div className="flex flex-col md:flex-row items-stretch justify-center gap-6 md:gap-4 relative">
        
        {/* Step 1 */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center w-full md:w-1/3 relative transform transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <div className="w-12 h-12 rounded-full bg-green-600 text-white flex items-center justify-center text-xl font-bold shadow-md mb-6">
            1
          </div>
          <div className="bg-green-100 p-5 rounded-2xl mb-6">
            <Utensils className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Post Surplus Food</h2>
          <p className="text-gray-600 text-sm leading-relaxed text-center">
            Donors snap a photo, let AI auto-detect portion counts and categories, specify pickup location, and publish in seconds.
          </p>
        </div>

        {/* Step 2 */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center w-full md:w-1/3 relative transform transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow-md mb-6">
            2
          </div>
          <div className="bg-blue-100 p-5 rounded-2xl mb-6">
            <Handshake className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Request & Match</h2>
          <p className="text-gray-600 text-sm leading-relaxed text-center">
            Verified local shelters, NGOs, and food banks browse real-time available listings and instantly claim matching quantities.
          </p>
        </div>

        {/* Step 3 */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center w-full md:w-1/3 relative transform transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center text-xl font-bold shadow-md mb-6">
            3
          </div>
          <div className="bg-red-100 p-5 rounded-2xl mb-6">
            <Heart className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Pick Up & Feed</h2>
          <p className="text-gray-600 text-sm leading-relaxed text-center">
            Recipients pick up food at the designated time window and deliver nourishing meals directly to empty plates.
          </p>
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-16">
        <Link
          to="/login"
          className="bg-green-600 text-white px-10 py-4 rounded-full text-lg font-bold shadow-xl hover:bg-green-700 transition-all transform hover:scale-105 inline-flex items-center gap-2"
        >
          <span>Get Started Now</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
