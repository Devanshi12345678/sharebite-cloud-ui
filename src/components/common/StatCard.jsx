import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'green' }) {
  const colorMap = {
    green: {
      bg: 'bg-green-100',
      text: 'text-green-600',
    },
    blue: {
      bg: 'bg-blue-100',
      text: 'text-blue-600',
    },
    red: {
      bg: 'bg-red-100',
      text: 'text-red-600',
    },
    amber: {
      bg: 'bg-amber-100',
      text: 'text-amber-600',
    },
    purple: {
      bg: 'bg-purple-100',
      text: 'text-purple-600',
    },
  };

  const scheme = colorMap[color] || colorMap.green;

  return (
    <div className="flex flex-col items-center bg-white rounded-3xl shadow-sm border border-gray-100 p-8 hover:shadow-md transition">
      {Icon && (
        <div className={`${scheme.bg} p-4 rounded-full mb-4`}>
          <Icon className={`w-8 h-8 ${scheme.text}`} />
        </div>
      )}
      <h3 className="text-4xl font-extrabold text-gray-900 mb-2">{value}</h3>
      <p className="text-gray-500 font-medium">{title}</p>
      {subtitle && <span className="text-xs text-gray-400 mt-1">{subtitle}</span>}
    </div>
  );
}
