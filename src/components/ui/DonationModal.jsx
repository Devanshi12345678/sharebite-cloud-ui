import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import toast from 'react-hot-toast';
import { UploadCloud, CheckCircle, Image as ImageIcon, AlertCircle } from 'lucide-react';

export default function DonationModal({ isOpen, onClose, onPostCreated }) {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    foodName: '',
    quantity: '',
    category: 'Cooked Meal',
    preparationDate: new Date().toISOString().slice(0, 16),
    expiryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    description: '',
    pickupAddress: user?.address || '',
    pickupTime: 'Today before 9:00 PM',
    phoneNumber: user?.phone || '',
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit. Please choose a smaller image.');
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      toast.error('Invalid file format. Please upload JPG, PNG, or WebP images.');
      return;
    }

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.foodName || !formData.quantity || !formData.pickupAddress) {
      toast.error('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading('Publishing food donation...');

    try {
      let finalImageUrl = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80';
      let finalImageKey = '';

      // Upload to Amazon S3 via Presigned URL if image is selected
      if (selectedFile) {
        toast.loading('Uploading food photo to Amazon S3...', { id: toastId });
        try {
          const uploadRes = await api.uploadImageToS3(selectedFile);
          if (uploadRes) {
            finalImageUrl = uploadRes.imageUrl;
            finalImageKey = uploadRes.imageKey;
          }
        } catch (s3Err) {
          console.warn('[S3 Upload Note]', s3Err.message);
          // If S3 upload fails due to lab bucket configuration, keep local preview so user can still proceed
          finalImageUrl = imagePreview || finalImageUrl;
        }
      }

      toast.loading('Saving donation record to Amazon DynamoDB...', { id: toastId });

      await onPostCreated({
        ...formData,
        imageUrl: finalImageUrl,
        imageKey: finalImageKey,
        donorName: user?.name || 'Community Donor',
        donorEmail: user?.email || '',
        donorPhone: formData.phoneNumber || user?.phone || '',
      });

      toast.success('Food donation posted successfully to cloud!', { id: toastId });
      onClose();

      // Reset Form
      setSelectedFile(null);
      setImagePreview(null);
      setFormData({
        foodName: '',
        quantity: '',
        category: 'Cooked Meal',
        preparationDate: new Date().toISOString().slice(0, 16),
        expiryDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        description: '',
        pickupAddress: user?.address || '',
        pickupTime: 'Today before 9:00 PM',
        phoneNumber: user?.phone || '',
      });
    } catch (err) {
      toast.error(err.message || 'Failed to post donation', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post Surplus Food Donation" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Amazon S3 Image Upload */}
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
            Food Package Image (Stored on Amazon S3)
          </label>
          <div className="border-2 border-dashed border-gray-300 hover:border-emerald-500 rounded-2xl p-4 text-center cursor-pointer transition relative bg-gray-50 hover:bg-emerald-50/30">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {imagePreview ? (
              <div className="relative flex items-center justify-center gap-4">
                <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-xl shadow border" />
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" /> Photo Selected ({selectedFile?.name})
                  </p>
                  <p className="text-xs text-gray-500">File size: {((selectedFile?.size || 0) / 1024).toFixed(1)} KB</p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-0.5">Click or drag another image to replace</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-2">
                <UploadCloud className="w-8 h-8 text-gray-400 mb-1" />
                <p className="text-sm font-semibold text-gray-700">Click to select food image</p>
                <p className="text-xs text-gray-500">Supports JPG, PNG, WebP (Max 5MB)</p>
              </div>
            )}
          </div>
        </div>

        {/* Food Name & Quantity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Food Item Name *</label>
            <input
              type="text"
              required
              value={formData.foodName}
              onChange={(e) => setFormData({ ...formData, foodName: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. Mixed Vegetable Rice & Dal"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Quantity / Servings *</label>
            <input
              type="text"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. 35 portions or 15 kg"
            />
          </div>
        </div>

        {/* Category & Pickup Window */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Food Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Cooked Meal">Cooked Meal (Catering & Freshly Cooked)</option>
              <option value="Fresh Produce">Fresh Produce (Fruits & Vegetables)</option>
              <option value="Packaged Food">Packaged Food (Bakery & Sealed Groceries)</option>
              <option value="Beverages">Beverages & Dairy Drinks</option>
              <option value="Other">Other Surplus Edibles</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Pickup Available Until</label>
            <input
              type="text"
              value={formData.pickupTime}
              onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. Today before 9:00 PM"
            />
          </div>
        </div>

        {/* Preparation Date & Expiry Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Preparation Date & Time</label>
            <input
              type="datetime-local"
              value={formData.preparationDate}
              onChange={(e) => setFormData({ ...formData, preparationDate: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Expiry / Best Before Date & Time</label>
            <input
              type="datetime-local"
              value={formData.expiryDate}
              onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
              className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Description & Dietary Notes */}
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Food Description & Handling Notes</label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Details on food packaging, temperature requirements, allergens, or preparation context..."
          />
        </div>

        {/* Pickup Address */}
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Pickup Address / Landmark *</label>
          <input
            type="text"
            required
            value={formData.pickupAddress}
            onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Detailed street address, building number, and landmark"
          />
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Donor Contact Phone Number *</label>
          <input
            type="tel"
            required
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="+91 98765 43210"
          />
        </div>

        {/* Buttons */}
        <div className="pt-3 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-1/2 py-2.5 px-4 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="w-1/2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition text-sm shadow-md"
          >
            {submitting ? 'Publishing to Cloud...' : 'Publish Food Donation'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
