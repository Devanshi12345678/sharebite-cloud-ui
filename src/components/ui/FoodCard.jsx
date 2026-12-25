import React from 'react';
import { MapPin, Phone, Clock, User, CheckCircle2, Calendar, Eye, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';

export default function FoodCard({
  food,
  onClaim,
  onViewDetails,
  isDonorView = false,
  onDelete,
  isRequested = false,
}) {
  const isAvailable = food.status === 'available' || food.status === 'requested';

  const categoryBadgeVariant = {
    'Fresh Produce': 'success',
    'Cooked Meal': 'warning',
    'Packaged Food': 'info',
    'Beverages': 'default',
    'Other': 'default',
  }[food.category || food.foodType] || 'default';

  const foodId = food.donationId || food.id;

  return (
    <div className="bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col group">
      {/* Food Image */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        <img
          src={food.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'}
          alt={food.foodName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80';
          }}
        />
        <div className="absolute top-3 right-3">
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
              food.status === 'available'
                ? 'bg-emerald-500 text-white'
                : food.status === 'requested'
                ? 'bg-amber-500 text-white'
                : food.status === 'claimed'
                ? 'bg-orange-500 text-white'
                : food.status === 'completed'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-500 text-white'
            }`}
          >
            {food.status === 'claimed' ? 'Allocated' : food.status}
          </span>
        </div>
        <div className="absolute top-3 left-3">
          <Badge variant={categoryBadgeVariant} size="sm">
            {food.category || food.foodType || 'General'}
          </Badge>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-700 transition">
              {food.foodName}
            </h3>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 whitespace-nowrap">
              {food.quantity}
            </span>
          </div>

          {/* Details list */}
          <div className="space-y-2 text-sm text-gray-600 mt-4 mb-4">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span className="line-clamp-2">{food.address || food.pickupAddress}</span>
            </div>

            {food.donorName && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">Donor: {food.donorName}</span>
              </div>
            )}

            {food.pickupTime && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="text-xs text-amber-700 font-medium">{food.pickupTime}</span>
              </div>
            )}

            {food.expiryDate && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="text-xs text-gray-500 font-medium">
                  Expiry: {new Date(food.expiryDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
          {isDonorView ? (
            <>
              <span className="text-xs text-gray-400">
                Posted {new Date(food.createdAt).toLocaleDateString()}
              </span>
              {onDelete && food.status !== 'completed' && (
                <button
                  onClick={() => onDelete(foodId)}
                  className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 font-medium transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </>
          ) : (
            <div className="w-full flex items-center gap-2">
              {onViewDetails && (
                <button
                  type="button"
                  onClick={() => onViewDetails(food)}
                  className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-emerald-700 hover:bg-gray-50 transition"
                  title="View complete food details"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}

              {isRequested ? (
                <div className="flex-1 bg-amber-50 text-amber-800 border border-amber-200 py-2.5 px-3 rounded-xl font-bold text-xs text-center flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600" />
                  <span>Request Submitted</span>
                </div>
              ) : isAvailable ? (
                <button
                  onClick={() => onClaim(food)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow transition-all active:scale-95 text-center text-sm"
                >
                  Request Food
                </button>
              ) : (
                <div className="flex-1 flex items-center justify-center gap-2 text-xs text-gray-500 bg-gray-100 py-2.5 px-3 rounded-xl font-medium">
                  <CheckCircle2 className="w-4 h-4 text-gray-400" />
                  <span>{food.status === 'completed' ? 'Distributed' : `Claimed (${food.claimedByName || 'NGO'})`}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
