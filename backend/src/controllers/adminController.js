import { config } from '../config.js';
import { db } from '../db.js';

export const adminController = {
  /**
   * Platform Analytics and Live Statistics
   */
  async getStats(currentUser) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    try {
      const [donations, users, requests] = await Promise.all([
        db.scan(config.tables.donations),
        db.scan(config.tables.users),
        db.scan(config.tables.requests),
      ]);

      const totalDonations = donations.length;
      const availableDonations = donations.filter((d) => d.status === 'available').length;
      const claimedDonations = donations.filter((d) => d.status === 'claimed' || d.status === 'requested').length;
      const completedDonations = donations.filter((d) => d.status === 'completed').length;

      const totalUsers = users.length;
      const activeDonors = users.filter((u) => u.role === 'donor').length;
      const activeNgos = users.filter((u) => u.role === 'ngo' || u.role === 'receiver').length;
      const suspendedUsers = users.filter((u) => u.isBlacklisted || u.status === 'suspended').length;

      const totalRequests = requests.length;
      const pendingRequests = requests.filter((r) => r.status === 'pending').length;
      const acceptedRequests = requests.filter((r) => r.status === 'accepted').length;

      // Category breakdown
      const categoryDistribution = {};
      donations.forEach((d) => {
        const cat = d.category || d.foodType || 'Other';
        categoryDistribution[cat] = (categoryDistribution[cat] || 0) + 1;
      });

      // Status breakdown
      const statusDistribution = {
        available: availableDonations,
        claimed: claimedDonations,
        completed: completedDonations,
      };

      return {
        status: 200,
        data: {
          totalDonations,
          availableDonations,
          claimedDonations,
          completedDonations,
          totalUsers,
          activeDonors,
          activeNgos,
          suspendedUsers,
          totalRequests,
          pendingRequests,
          acceptedRequests,
          categoryDistribution,
          statusDistribution,
        },
      };
    } catch (err) {
      console.error('[Admin] Stats calculation error:', err.message);
      return { status: 500, data: { error: 'Failed to compute dashboard analytics', details: err.message } };
    }
  },

  /**
   * List All Registered Users
   */
  async getUsers(currentUser) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    const users = await db.scan(config.tables.users);
    const sanitized = users.map(({ passwordHash: _, ...user }) => ({
      ...user,
      id: user.userId, // frontend compatibility
    }));

    sanitized.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: sanitized };
  },

  /**
   * Toggle User Account Suspension / Verification
   */
  async updateUserStatus(currentUser, userId, body) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    const user = await db.get(config.tables.users, { userId });
    if (!user) {
      return { status: 404, data: { error: 'User not found.' } };
    }

    const isBlacklisted = body.isBlacklisted !== undefined ? body.isBlacklisted : !user.isBlacklisted;
    const status = isBlacklisted ? 'suspended' : 'active';

    const updated = {
      ...user,
      isBlacklisted,
      status,
      updatedAt: new Date().toISOString(),
    };

    await db.put(config.tables.users, updated);
    const { passwordHash: _, ...profile } = updated;

    console.log(`[Admin] User ${userId} status updated to: ${status} by admin ${currentUser.email}`);
    return { status: 200, data: { message: `User account ${status}`, user: profile } };
  },

  /**
   * List All Donations (Ledger View)
   */
  async getAllDonations(currentUser) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    const donations = await db.scan(config.tables.donations);
    donations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: donations };
  },

  /**
   * List All Requests (Global Oversight)
   */
  async getAllRequests(currentUser) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    const requests = await db.scan(config.tables.requests);
    requests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: requests };
  },

  /**
   * Delete Inappropriate or Expired Donation
   */
  async deleteDonation(currentUser, donationId) {
    if (!currentUser || currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Access restricted to administrators.' } };
    }

    await db.delete(config.tables.donations, { donationId });
    console.log(`[Admin] Admin ${currentUser.email} deleted donation ${donationId}`);
    return { status: 200, data: { message: 'Donation removed by administrator', donationId } };
  },
};
