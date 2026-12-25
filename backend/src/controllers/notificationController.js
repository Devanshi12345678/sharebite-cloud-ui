import { config } from '../config.js';
import { db } from '../db.js';

export const notificationController = {
  /**
   * List In-App Notifications for Current User
   */
  async listNotifications(currentUser) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    let items = [];
    try {
      items = await db.query(config.tables.notifications, {
        IndexName: 'userId-createdAt-index',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': currentUser.userId },
      });
    } catch (err) {
      console.warn('[Notification] Index query fallback to scan:', err.message);
    }

    if (!items || items.length === 0) {
      items = await db.scan(config.tables.notifications, {
        FilterExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': currentUser.userId },
      });
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { status: 200, data: items };
  },

  /**
   * Mark Notification as Read
   */
  async markRead(currentUser, notificationId) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const notif = await db.get(config.tables.notifications, { notificationId });
    if (!notif) {
      return { status: 404, data: { error: 'Notification not found' } };
    }

    if (notif.userId !== currentUser.userId) {
      return { status: 403, data: { error: 'Unauthorized' } };
    }

    const updated = {
      ...notif,
      isRead: true,
      updatedAt: new Date().toISOString(),
    };
    await db.put(config.tables.notifications, updated);

    return { status: 200, data: updated };
  },
};
