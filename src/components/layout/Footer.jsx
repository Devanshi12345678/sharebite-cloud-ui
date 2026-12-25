import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Cloud, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-20 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center text-white text-base">🍲</div>
              <span className="font-serif font-bold text-2xl text-green-900">Share<span className="text-[#c4602a]">Bite</span></span>
            </div>
            <p className="text-gray-600 text-sm max-w-sm mb-4">
              Cloud-based digital food donation and distribution platform powered by AWS serverless architecture.
            </p>
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full text-xs text-emerald-800 font-medium">
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              <span>AWS Serverless: S3 • Lambda • DynamoDB • API Gateway • SNS</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link to="/about" className="hover:text-green-700 transition">About the Project</Link></li>
              <li><Link to="/how-it-works" className="hover:text-green-700 transition">How It Works</Link></li>
              <li><Link to="/faq" className="hover:text-green-700 transition">FAQ</Link></li>
              <li><Link to="/tech" className="hover:text-green-700 transition">Cloud Architecture</Link></li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider mb-4">Portals</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link to="/donor" className="hover:text-green-700 transition">Donor Dashboard</Link></li>
              <li><Link to="/receiver" className="hover:text-green-700 transition">Receiver Feed</Link></li>
              <li><Link to="/admin" className="hover:text-green-700 transition">Admin Center</Link></li>
              <li><Link to="/contact" className="hover:text-green-700 transition">Contact & Help</Link></li>
            </ul>
          </div>

        </div>

        <div className="border-t border-gray-100 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} ShareBite UI Kit. Open Source for Cloud Computing Research & Education.</p>
          <div className="flex items-center gap-1">
            <span>Built with care for local communities</span>
            <Heart className="w-3.5 h-3.5 text-red-500 inline fill-red-500 ml-1" />
          </div>
        </div>
      </div>
    </footer>
  );
}
