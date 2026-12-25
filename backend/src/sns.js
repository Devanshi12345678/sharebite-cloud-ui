import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { config } from './config.js';
import { db } from './db.js';

let snsClient = null;
const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const hasAwsCredentials = !!process.env.AWS_ACCESS_KEY_ID;

function getSnsClient() {
  if (snsClient) return snsClient;
  if (!isLambda && !hasAwsCredentials && config.offlineMode) {
    return null;
  }
  try {
    snsClient = new SNSClient({ region: config.region });
    return snsClient;
  } catch (err) {
    console.warn('[SNS] Client initialization failed:', err.message);
    return null;
  }
}

export const snsService = {
  /**
   * Publishes notification to Amazon SNS and stores in-app notification record in DynamoDB.
   */
  async notify({ recipientUserId, title, message, type, referenceId = null }) {
    const timestamp = new Date().toISOString();
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // 1. Store in DynamoDB for in-app notification center
    try {
      if (recipientUserId) {
        await db.put(config.tables.notifications, {
          notificationId,
          userId: recipientUserId,
          title,
          message,
          type: type || 'general',
          referenceId,
          isRead: false,
          createdAt: timestamp,
        });
        console.log(`[Notification] In-app notification created for ${recipientUserId}: "${title}"`);
      }
    } catch (err) {
      console.warn('[Notification] Failed to save in-app notification record:', err.message);
    }

    // 2. Publish to Amazon SNS Topic if configured
    const topicArn = config.sns.topicArn;
    if (!topicArn) {
      console.log(`[SNS-Mock] Simulated alert published: [${title}] ${message}`);
      return { success: true, simulated: true };
    }

    const client = getSnsClient();
    if (!client) {
      console.log(`[SNS-Offline] Offline mode, skipped AWS SNS publish: ${title}`);
      return { success: true, simulated: true };
    }

    try {
      const payload = {
        default: message,
        email: `${title}\n\n${message}\n\nTimestamp: ${timestamp}\nPlatform: ShareBite Cloud Platform`,
      };

      const command = new PublishCommand({
        TopicArn: topicArn,
        Subject: `ShareBite: ${title}`,
        Message: JSON.stringify(payload),
        MessageStructure: 'json',
      });

      const response = await client.send(command);
      console.log(`[SNS] Message published successfully (MessageId: ${response.MessageId}) for topic ${topicArn}`);
      return { success: true, messageId: response.MessageId };
    } catch (err) {
      console.error(`[SNS] Failed to publish message to topic ${topicArn}:`, err.message);
      // We purposefully DO NOT re-throw, so an SNS failure never fails the underlying donation/request flow
      return { success: false, error: err.message };
    }
  },
};
