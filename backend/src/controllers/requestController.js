import { config } from '../config.js';
import { db } from '../db.js';
import { snsService } from '../sns.js';

export const requestController = {
  /**
   * Submit Food Donation Request (NGO)
   */
  async createRequest(currentUser, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const { donationId, orgName, phone, pickupNotes } = body;
    if (!donationId) {
      return { status: 400, data: { error: 'Donation ID is required.' } };
    }

    // 1. Fetch donation
    const donation = await db.get(config.tables.donations, { donationId });
    if (!donation) {
      return { status: 404, data: { error: 'Donation listing not found.' } };
    }

    if (donation.status === 'completed' || donation.status === 'cancelled') {
      return { status: 400, data: { error: 'This donation is no longer available for requests.' } };
    }

    // Prevent donor from requesting their own food
    if (donation.donorId === currentUser.userId) {
      return { status: 400, data: { error: 'You cannot request your own food donation.' } };
    }

    // 2. Prevent duplicate active requests from the same NGO
    let existingRequests = [];
    try {
      existingRequests = await db.query(config.tables.requests, {
        IndexName: 'ngoId-index',
        KeyConditionExpression: 'ngoId = :ngoId',
        ExpressionAttributeValues: { ':ngoId': currentUser.userId },
      });
    } catch (err) {
      console.warn('[Request] ngoId-index query fallback to scan:', err.message);
    }

    if (!existingRequests || existingRequests.length === 0) {
      existingRequests = await db.scan(config.tables.requests, {
        FilterExpression: 'ngoId = :ngoId',
        ExpressionAttributeValues: { ':ngoId': currentUser.userId },
      });
    }

    const duplicate = existingRequests.find(
      (r) => r.donationId === donationId && r.status !== 'rejected' && r.status !== 'cancelled'
    );

    if (duplicate) {
      return {
        status: 400,
        data: {
          error: 'You have already submitted an active request for this food item.',
          existingRequestId: duplicate.requestId,
        },
      };
    }

    const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    const finalOrgName = orgName || currentUser.organization || currentUser.name;

    const requestItem = {
      requestId,
      id: requestId, // compatibility alias
      donationId,
      foodName: donation.foodName,
      foodType: donation.foodType || donation.category,
      donorId: donation.donorId,
      donorName: donation.donorName,
      donorEmail: donation.donorEmail,
      donorPhone: donation.donorPhone || donation.phoneNumber,
      ngoId: currentUser.userId,
      ngoName: currentUser.name,
      ngoEmail: currentUser.email,
      ngoOrg: finalOrgName,
      ngoPhone: phone || currentUser.phone || '',
      pickupNotes: pickupNotes || '',
      status: 'pending', // pending | accepted | rejected | completed | cancelled
      collectionStatus: 'awaiting_decision', // awaiting_decision | awaiting_pickup | picked_up | distributed
      createdAt: now,
      updatedAt: now,
    };

    // Save request
    await db.put(config.tables.requests, requestItem);

    // Update donation status to 'requested' if it was 'available'
    if (donation.status === 'available') {
      await db.put(config.tables.donations, {
        ...donation,
        status: 'requested',
        updatedAt: now,
      });
    }

    // Publish SNS notification to donor
    await snsService.notify({
      recipientUserId: donation.donorId,
      title: `New Food Request: ${donation.foodName}`,
      message: `${finalOrgName} has requested your donation "${donation.foodName}" (${donation.quantity}). Please log in to accept or decline.`,
      type: 'request_received',
      referenceId: requestId,
    });

    console.log(`[Request] Request ${requestId} submitted by NGO ${currentUser.email} for donation ${donationId}`);
    return {
      status: 201,
      data: {
        message: 'Request submitted successfully to donor',
        request: requestItem,
      },
    };
  },

  /**
   * Get Requests submitted by calling NGO
   */
  async getMyRequests(currentUser) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    let items = [];
    try {
      items = await db.query(config.tables.requests, {
        IndexName: 'ngoId-index',
        KeyConditionExpression: 'ngoId = :ngoId',
        ExpressionAttributeValues: { ':ngoId': currentUser.userId },
      });
    } catch (err) {
      console.warn('[Request] ngoId-index query fallback to scan:', err.message);
    }

    if (!items || items.length === 0) {
      items = await db.scan(config.tables.requests, {
        FilterExpression: 'ngoId = :ngoId',
        ExpressionAttributeValues: { ':ngoId': currentUser.userId },
      });
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: items };
  },

  /**
   * Get Incoming Requests for Donor's Donations
   */
  async getDonorRequests(currentUser) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    let items = await db.scan(config.tables.requests, {
      FilterExpression: 'donorId = :donorId',
      ExpressionAttributeValues: { ':donorId': currentUser.userId },
    });

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: items };
  },

  /**
   * Donor Accepts Request
   */
  async acceptRequest(currentUser, requestId) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const requestItem = await db.get(config.tables.requests, { requestId });
    if (!requestItem) {
      return { status: 404, data: { error: 'Request not found' } };
    }

    // Verify ownership
    if (requestItem.donorId !== currentUser.userId && currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Only the listing donor can accept this request.' } };
    }

    if (requestItem.status === 'accepted') {
      return { status: 400, data: { error: 'This request is already accepted.' } };
    }

    const now = new Date().toISOString();

    // 1. Mark request as accepted
    const updatedRequest = {
      ...requestItem,
      status: 'accepted',
      collectionStatus: 'awaiting_pickup',
      updatedAt: now,
    };
    await db.put(config.tables.requests, updatedRequest);

    // 2. Update donation status to 'claimed'
    const donation = await db.get(config.tables.donations, { donationId: requestItem.donationId });
    if (donation) {
      await db.put(config.tables.donations, {
        ...donation,
        status: 'claimed',
        claimedBy: requestItem.ngoId,
        claimedByName: requestItem.ngoOrg,
        acceptedRequestId: requestId,
        updatedAt: now,
      });
    }

    // 3. Automatically reject any other pending requests for this donation
    try {
      const otherRequests = await db.scan(config.tables.requests, {
        FilterExpression: 'donationId = :donationId AND requestId <> :currId AND #status = :pending',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':donationId': requestItem.donationId,
          ':currId': requestId,
          ':pending': 'pending',
        },
      });

      for (const req of otherRequests) {
        await db.put(config.tables.requests, {
          ...req,
          status: 'rejected',
          rejectionReason: 'Another NGO request was selected by donor',
          updatedAt: now,
        });
      }
    } catch (err) {
      console.warn('[Request] Auto-reject competing requests error:', err.message);
    }

    // 4. Send SNS notification & in-app alert to NGO
    await snsService.notify({
      recipientUserId: requestItem.ngoId,
      title: `Request Accepted: ${requestItem.foodName}`,
      message: `Great news! Donor ${currentUser.name} accepted your request for "${requestItem.foodName}". Pickup address: ${donation?.address || 'See details in portal'}. Phone: ${donation?.phoneNumber || currentUser.phone || 'N/A'}.`,
      type: 'request_accepted',
      referenceId: requestId,
    });

    console.log(`[Request] Request ${requestId} accepted by donor ${currentUser.email}`);
    return {
      status: 200,
      data: {
        message: 'Request accepted successfully',
        request: updatedRequest,
      },
    };
  },

  /**
   * Donor Rejects Request
   */
  async rejectRequest(currentUser, requestId) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const requestItem = await db.get(config.tables.requests, { requestId });
    if (!requestItem) {
      return { status: 404, data: { error: 'Request not found' } };
    }

    if (requestItem.donorId !== currentUser.userId && currentUser.role !== 'admin') {
      return { status: 403, data: { error: 'Only the listing donor can decline this request.' } };
    }

    const now = new Date().toISOString();

    const updatedRequest = {
      ...requestItem,
      status: 'rejected',
      updatedAt: now,
    };
    await db.put(config.tables.requests, updatedRequest);

    // If no other pending requests, revert donation status to 'available'
    const donation = await db.get(config.tables.donations, { donationId: requestItem.donationId });
    if (donation && donation.status === 'requested') {
      const remainingPending = await db.scan(config.tables.requests, {
        FilterExpression: 'donationId = :donationId AND #status = :pending AND requestId <> :currId',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':donationId': requestItem.donationId,
          ':pending': 'pending',
          ':currId': requestId,
        },
      });

      if (!remainingPending || remainingPending.length === 0) {
        await db.put(config.tables.donations, {
          ...donation,
          status: 'available',
          updatedAt: now,
        });
      }
    }

    // Notify NGO
    await snsService.notify({
      recipientUserId: requestItem.ngoId,
      title: `Request Update: ${requestItem.foodName}`,
      message: `Your request for food donation "${requestItem.foodName}" could not be accommodated at this time.`,
      type: 'request_rejected',
      referenceId: requestId,
    });

    console.log(`[Request] Request ${requestId} declined by donor ${currentUser.email}`);
    return {
      status: 200,
      data: {
        message: 'Request declined',
        request: updatedRequest,
      },
    };
  },

  /**
   * Update Collection & Distribution Progress (NGO or Donor)
   * Status progression: 'awaiting_pickup' -> 'picked_up' -> 'distributed' (completed)
   */
  async updateProgress(currentUser, requestId, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const { status, collectionStatus } = body;
    const requestItem = await db.get(config.tables.requests, { requestId });
    if (!requestItem) {
      return { status: 404, data: { error: 'Request not found' } };
    }

    // Verify authorized party: NGO, Donor, or Admin
    const isNgo = requestItem.ngoId === currentUser.userId;
    const isDonor = requestItem.donorId === currentUser.userId;
    const isAdmin = currentUser.role === 'admin';

    if (!isNgo && !isDonor && !isAdmin) {
      return { status: 403, data: { error: 'You are not authorized to update this request.' } };
    }

    const now = new Date().toISOString();
    const newCollectionStatus = collectionStatus || status;
    const isComplete = newCollectionStatus === 'distributed' || status === 'completed';

    const updatedRequest = {
      ...requestItem,
      collectionStatus: newCollectionStatus,
      status: isComplete ? 'completed' : requestItem.status,
      updatedAt: now,
    };
    await db.put(config.tables.requests, updatedRequest);

    // If marked distributed / completed, update the parent donation
    if (isComplete) {
      const donation = await db.get(config.tables.donations, { donationId: requestItem.donationId });
      if (donation) {
        await db.put(config.tables.donations, {
          ...donation,
          status: 'completed',
          updatedAt: now,
        });
      }

      // Notify both parties
      await snsService.notify({
        recipientUserId: requestItem.donorId,
        title: `Donation Completed: ${requestItem.foodName}`,
        message: `Your donation "${requestItem.foodName}" has been successfully distributed to beneficiaries by ${requestItem.ngoOrg}! Thank you for reducing food waste.`,
        type: 'donation_completed',
        referenceId: requestId,
      });
    }

    return {
      status: 200,
      data: {
        message: 'Progress updated successfully',
        request: updatedRequest,
      },
    };
  },
};
