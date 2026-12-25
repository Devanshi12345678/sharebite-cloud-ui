import { config } from '../config.js';
import { db } from '../db.js';
import { s3Service } from '../s3.js';

export const donationController = {
  /**
   * Request Presigned S3 Upload URL for Food Image
   */
  async getUploadUrl(currentUser, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const { fileName, fileType } = body;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

    if (fileType && !allowedTypes.includes(fileType.toLowerCase())) {
      return {
        status: 400,
        data: { error: 'Invalid file format. Only JPG, PNG, and WebP images are permitted.' },
      };
    }

    try {
      const uploadInfo = await s3Service.getPresignedUploadUrl(
        currentUser.userId,
        fileName || 'food.jpg',
        fileType || 'image/jpeg'
      );
      return { status: 200, data: uploadInfo };
    } catch (err) {
      return { status: 500, data: { error: 'Failed to generate S3 upload URL', details: err.message } };
    }
  },

  /**
   * Create Food Donation
   */
  async createDonation(currentUser, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const {
      foodName,
      quantity,
      foodType,
      category,
      preparationDate,
      expiryDate,
      description,
      address,
      pickupAddress,
      pickupTime,
      phoneNumber,
      imageUrl,
      imageKey,
    } = body;

    if (!foodName || !quantity || (!address && !pickupAddress)) {
      return {
        status: 400,
        data: { error: 'Food name, quantity, and pickup address are mandatory.' },
      };
    }

    const donationId = `don-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();

    const selectedCategory = category || foodType || 'Cooked Meal';
    const finalAddress = address || pickupAddress;

    const donation = {
      donationId,
      id: donationId, // alias for frontend compatibility
      donorId: currentUser.userId,
      donorName: currentUser.name,
      donorEmail: currentUser.email,
      donorPhone: phoneNumber || currentUser.phone || '',
      foodName: foodName.trim(),
      category: selectedCategory,
      foodType: selectedCategory, // alias for existing UI components
      quantity: quantity.trim(),
      preparationDate: preparationDate || now,
      expiryDate: expiryDate || '',
      description: description ? description.trim() : '',
      address: finalAddress.trim(),
      pickupAddress: finalAddress.trim(),
      pickupTime: pickupTime || 'Today before 8:00 PM',
      phoneNumber: phoneNumber || currentUser.phone || '',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      imageKey: imageKey || '',
      status: 'available', // available | requested | accepted | completed | cancelled
      createdAt: now,
      updatedAt: now,
    };

    await db.put(config.tables.donations, donation);
    console.log(`[Donation] Created new donation: ${donationId} ("${foodName}") by ${currentUser.email}`);

    return {
      status: 201,
      data: {
        message: 'Donation published successfully',
        donation,
      },
    };
  },

  /**
   * List Available Food Donations (for NGO / Public Discovery)
   */
  async listDonations(queryParams = {}) {
    const { category, search, status = 'available' } = queryParams;

    let items = [];

    // Query available donations
    try {
      if (status) {
        items = await db.query(config.tables.donations, {
          IndexName: 'status-createdAt-index',
          KeyConditionExpression: '#status = :status',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':status': status },
        });
      }
    } catch (err) {
      console.warn('[Donation] status-createdAt-index query fallback to scan:', err.message);
    }

    if (!items || items.length === 0) {
      items = await db.scan(config.tables.donations);
      if (status && status !== 'all') {
        items = items.filter((d) => d.status === status);
      }
    }

    // Filter by category if selected
    if (category && category !== 'All') {
      items = items.filter(
        (d) => (d.category && d.category.toLowerCase() === category.toLowerCase()) ||
               (d.foodType && d.foodType.toLowerCase() === category.toLowerCase())
      );
    }

    // Filter by search query (foodName or address)
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      items = items.filter(
        (d) =>
          (d.foodName && d.foodName.toLowerCase().includes(q)) ||
          (d.address && d.address.toLowerCase().includes(q)) ||
          (d.category && d.category.toLowerCase().includes(q))
      );
    }

    // Sort descending by createdAt
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return { status: 200, data: items };
  },

  /**
   * List Authenticated Donor's Own Donations
   */
  async getMyDonations(currentUser) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    let items = [];
    try {
      items = await db.query(config.tables.donations, {
        IndexName: 'donorId-createdAt-index',
        KeyConditionExpression: 'donorId = :donorId',
        ExpressionAttributeValues: { ':donorId': currentUser.userId },
      });
    } catch (err) {
      console.warn('[Donation] donorId index fallback to scan:', err.message);
    }

    if (!items || items.length === 0) {
      items = await db.scan(config.tables.donations, {
        FilterExpression: 'donorId = :donorId',
        ExpressionAttributeValues: { ':donorId': currentUser.userId },
      });
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: items };
  },

  /**
   * Get Specific Donation Details
   */
  async getDonationById(donationId) {
    if (!donationId) {
      return { status: 400, data: { error: 'Donation ID is required' } };
    }

    const donation = await db.get(config.tables.donations, { donationId });
    if (!donation) {
      return { status: 404, data: { error: 'Donation not found' } };
    }

    return { status: 200, data: donation };
  },

  /**
   * Update Food Donation (Donor ownership enforced)
   */
  async updateDonation(currentUser, donationId, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const donation = await db.get(config.tables.donations, { donationId });
    if (!donation) {
      return { status: 404, data: { error: 'Donation not found' } };
    }

    // Verify ownership
    if (donation.donorId !== currentUser.userId && currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'You do not have permission to modify this donation.' } };
    }

    const updated = {
      ...donation,
      foodName: body.foodName || donation.foodName,
      category: body.category || body.foodType || donation.category,
      foodType: body.category || body.foodType || donation.foodType,
      quantity: body.quantity || donation.quantity,
      preparationDate: body.preparationDate || donation.preparationDate,
      expiryDate: body.expiryDate || donation.expiryDate,
      description: body.description !== undefined ? body.description : donation.description,
      address: body.address || body.pickupAddress || donation.address,
      pickupAddress: body.address || body.pickupAddress || donation.pickupAddress,
      pickupTime: body.pickupTime || donation.pickupTime,
      phoneNumber: body.phoneNumber || donation.phoneNumber,
      imageUrl: body.imageUrl || donation.imageUrl,
      updatedAt: new Date().toISOString(),
    };

    await db.put(config.tables.donations, updated);
    return { status: 200, data: { message: 'Donation updated successfully', donation: updated } };
  },

  /**
   * Delete Food Donation (Donor ownership enforced)
   */
  async deleteDonation(currentUser, donationId) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const donation = await db.get(config.tables.donations, { donationId });
    if (!donation) {
      return { status: 404, data: { error: 'Donation not found' } };
    }

    if (donation.donorId !== currentUser.userId && currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'You are not authorized to delete this donation.' } };
    }

    if (donation.status === 'completed') {
      return { status: 400, data: { error: 'Cannot delete a donation that has already been distributed.' } };
    }

    await db.delete(config.tables.donations, { donationId });
    console.log(`[Donation] Deleted donation ${donationId} by ${currentUser.email}`);

    return { status: 200, data: { message: 'Donation deleted successfully', donationId } };
  },
};
