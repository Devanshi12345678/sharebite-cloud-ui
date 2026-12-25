import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, Target, Globe, Shield } from 'lucide-react';

export default function About() {
  const team = [
    { name: "Sahil Kumar", id: "23BA110224" },
    { name: "Mrityudaman Dhaka", id: "23BCE10164" },
    { name: "Vinay Singh", id: "23BCY10336" },
    { name: "Aman Kumar", id: "23BCE10302" },
    { name: "Lakshyawardhan Singh", id: "23BCE10631" },
    { name: "Mohit Thakur", id: "23MIP10009" }
  ];

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4 pb-16">
      
      {/* Header Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 mb-4">About ShareBite</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
          A Cloud-Ready, Microservices-Enabled Solution for Surplus Food Redistribution.
        </p>
      </div>

      {/* Mission & Concept Section */}
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100 mb-10 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Our Vision</h2>
        
        <div className="grid md:grid-cols-2 gap-8 mt-4">
          <div>
            <h3 className="text-xl font-bold text-green-700 mb-2">The Concept</h3>
            <p className="text-gray-700 leading-relaxed">
              ShareBite is a centralized platform connecting restaurants, grocery stores, banquet caterers, and individuals (Donors) with local shelters and NGOs (Recipients).
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-green-700 mb-2">The Mission</h3>
            <p className="text-gray-700 leading-relaxed">
              To streamline the donation process, making it as effortless and transparent to donate surplus food as it is to order a meal online.
            </p>
          </div>
          <div className="md:col-span-2 bg-green-50 p-6 rounded-2xl border border-green-100">
            <h3 className="text-xl font-bold text-green-800 mb-2 text-center">Our Core Value</h3>
            <p className="text-gray-700 text-center">
              Reducing the environmental carbon footprint of discarded food while alleviating community hunger through scalable cloud software.
            </p>
          </div>
        </div>
      </div>

      {/* The Problem Statement Section */}
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100 mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 border-b pb-4 text-center md:text-left">
          The Problem Statement
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-2xl font-bold text-red-600 mb-2">30% Food Waste</h3>
            <p className="text-gray-600 text-sm">Over 30% of global food production is wasted every single year, generating massive carbon emissions.</p>
          </div>
          
          <div className="flex flex-col items-center text-center">
            <div className="text-5xl mb-4">⏳</div>
            <h3 className="text-2xl font-bold text-orange-500 mb-2">Time Sensitivity</h3>
            <p className="text-gray-600 text-sm">Perishable food requires an immediate real-time redistribution system to ensure meals reach people safely before spoiling.</p>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="text-5xl mb-4">🤝</div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">Logistics Gap</h3>
            <p className="text-gray-600 text-sm">Donors often lack direct channels to local verified charities. ShareBite closes this communication loop.</p>
          </div>
        </div>
      </div>

      {/* Engineering Team */}
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100 mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 border-b pb-4 text-center md:text-left">
          Project Team
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {team.map((member, idx) => (
            <div key={idx} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-green-800 font-bold flex items-center justify-center text-sm">
                {member.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">{member.name}</p>
                <p className="text-xs text-gray-500 font-mono">{member.id}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
