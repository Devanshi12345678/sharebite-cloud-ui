import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, Utensils, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';

export default function Home() {
  const { user, role } = useAuth();
  const { stats } = useFood();

  return (
    <div className="flex flex-col items-center pb-12">
      {/* Top Hero Section */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between mt-8 mb-16 gap-10">
        
        {/* Left Side: Text and Buttons */}
        <div className="md:w-1/2 text-left">
          <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 px-3.5 py-1.5 rounded-full text-xs font-bold text-green-800 mb-6">
            <Zap className="w-3.5 h-3.5 text-green-600" />
            <span>AI-Powered Cloud Food Redistribution</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
            Share Food, <br />
            <span className="text-green-600">Spread Hope.</span>
          </h1>

          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            ShareBite bridges the gap between surplus catering food and empty plates.
            Join our community to donate your excess food or find meals for local shelters.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to={user ? '/donor' : '/login'}
              className="bg-green-600 text-white px-8 py-4 rounded-full text-lg font-bold shadow-lg hover:bg-green-700 transition-all transform hover:-translate-y-1 flex items-center gap-2"
            >
              <span>Donate Food</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to={user ? '/receiver' : '/login'}
              className="bg-white text-green-600 border-2 border-green-600 px-8 py-4 rounded-full text-lg font-bold shadow-lg hover:bg-green-50 transition-all transform hover:-translate-y-1"
            >
              Find Food Feed
            </Link>
          </div>
        </div>

        {/* Right Side: Hero Visual */}
        <div className="md:w-1/2 w-full flex justify-center">
          <div className="relative w-full max-w-lg">
            <img
              src="https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?w=800&auto=format&fit=crop&q=80"
              alt="People sharing healthy food"
              className="rounded-3xl shadow-2xl object-cover h-84 md:h-96 w-full border-4 border-white"
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Real-Time Verification</p>
                <p className="text-sm font-bold text-gray-800">100% Safe Community</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Impact Statistics Box */}
      <div className="w-full bg-white rounded-3xl shadow-xl p-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-center border border-gray-100 mt-6">
        
        {/* Stat 1 */}
        <div className="flex flex-col items-center">
          <div className="bg-green-100 p-4 rounded-full mb-4">
            <Utensils className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-4xl font-extrabold text-gray-900 mb-2">500+</h3>
          <p className="text-gray-500 font-medium">Meals Shared Across Cities</p>
        </div>

        {/* Stat 2 */}
        <div className="flex flex-col items-center">
          <div className="bg-blue-100 p-4 rounded-full mb-4">
            <Users className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-4xl font-extrabold text-gray-900 mb-2">250+</h3>
          <p className="text-gray-500 font-medium">Active Donors & Volunteers</p>
        </div>

        {/* Stat 3 */}
        <div className="flex flex-col items-center">
          <div className="bg-red-100 p-4 rounded-full mb-4">
            <Heart className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-4xl font-extrabold text-gray-900 mb-2">100+</h3>
          <p className="text-gray-500 font-medium">NGOs & Orphanages Supported</p>
        </div>

      </div>
    </div>
  );
}
