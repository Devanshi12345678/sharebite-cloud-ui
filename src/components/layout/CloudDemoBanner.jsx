import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Cloud, UserCheck, ShieldAlert, Layers, ChevronUp, ChevronDown, Check } from 'lucide-react';

export default function CloudDemoBanner() {
  const { user, role, switchRole } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const isCloudBackendConfigured = !!import.meta.env.VITE_API_URL;

  const roles = [
    { key: 'donor', label: 'Donor', icon: '🍲', color: 'bg-amber-100 text-amber-900 border-amber-300' },
    { key: 'receiver', label: 'Receiver', icon: '🤲', color: 'bg-orange-100 text-orange-900 border-orange-300' },
    { key: 'admin', label: 'Admin', icon: '🛡️', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    { key: 'guest', label: 'Logged Out', icon: '👤', color: 'bg-gray-100 text-gray-800 border-gray-300' },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50 transition-all duration-300 max-w-sm w-full px-2">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-300 overflow-hidden">
        {/* Header Bar */}
        <div 
          onClick={() => setCollapsed(!collapsed)}
          className="bg-gray-900 text-white px-4 py-2.5 flex items-center justify-between cursor-pointer select-none"
        >
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold tracking-wide uppercase">Cloud Demo Controls</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">
              {isCloudBackendConfigured ? 'Live Cloud API' : 'Standalone Mock Mode'}
            </span>
            {collapsed ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </div>
        </div>

        {/* Controls Body */}
        {!collapsed && (
          <div className="p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between text-gray-600">
              <span className="font-semibold text-gray-700">Quick Switch Role:</span>
              <span className="text-[11px] text-gray-500">
                Active: <strong className="text-green-700 uppercase">{role || 'Guest'}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {roles.map((r) => {
                const isActive = (r.key === 'guest' && !user) || (user && role === r.key);
                return (
                  <button
                    key={r.key}
                    onClick={() => switchRole(r.key)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border font-medium transition-all ${
                      isActive
                        ? `${r.color} font-bold ring-2 ring-emerald-500 ring-offset-1`
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{r.icon}</span>
                      <span>{r.label}</span>
                    </span>
                    {isActive && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-gray-500 leading-snug pt-1 border-t border-gray-100">
              💡 Switch between roles instantly during your cloud computing demonstration without re-authenticating.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
