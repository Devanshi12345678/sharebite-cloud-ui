import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { config } from './config.js';

let docClient = null;
const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const hasAwsCredentials = !!process.env.AWS_ACCESS_KEY_ID;

// In-memory fallback database for local development and offline testing
class LocalStore {
  constructor() {
    this.tables = {
      [config.tables.users]: new Map(),
      [config.tables.donations]: new Map(),
      [config.tables.requests]: new Map(),
      [config.tables.notifications]: new Map(),
    };
  }

  getTable(name) {
    if (!this.tables[name]) {
      this.tables[name] = new Map();
    }
    return this.tables[name];
  }

  async get(tableName, key) {
    const table = this.getTable(tableName);
    const keyVal = Object.values(key)[0];
    const item = table.get(keyVal);
    return item ? { ...item } : null;
  }

  async put(tableName, item) {
    const table = this.getTable(tableName);
    // Find primary key attribute: userId, donationId, requestId, notificationId, or id
    const pkKey = Object.keys(item).find((k) =>
      ['userId', 'donationId', 'requestId', 'notificationId', 'id'].includes(k)
    );
    const pkVal = item[pkKey];
    table.set(pkVal, { ...item });
    return item;
  }

  async delete(tableName, key) {
    const table = this.getTable(tableName);
    const keyVal = Object.values(key)[0];
    table.delete(keyVal);
    return true;
  }

  async query(tableName, options = {}) {
    const table = this.getTable(tableName);
    let items = Array.from(table.values());

    if (options.IndexName === 'email-index' && options.KeyConditionExpression) {
      const emailMatch = options.ExpressionAttributeValues?.[':email'];
      if (emailMatch) {
        items = items.filter((i) => i.email === emailMatch);
      }
    } else if (options.IndexName === 'donorId-createdAt-index') {
      const donorId = options.ExpressionAttributeValues?.[':donorId'];
      if (donorId) {
        items = items.filter((i) => i.donorId === donorId);
      }
    } else if (options.IndexName === 'status-createdAt-index') {
      const status = options.ExpressionAttributeValues?.[':status'];
      if (status) {
        items = items.filter((i) => i.status === status);
      }
    } else if (options.IndexName === 'ngoId-index') {
      const ngoId = options.ExpressionAttributeValues?.[':ngoId'];
      if (ngoId) {
        items = items.filter((i) => i.ngoId === ngoId);
      }
    } else if (options.IndexName === 'donationId-index') {
      const donationId = options.ExpressionAttributeValues?.[':donationId'];
      if (donationId) {
        items = items.filter((i) => i.donationId === donationId);
      }
    } else if (options.IndexName === 'userId-createdAt-index') {
      const userId = options.ExpressionAttributeValues?.[':userId'];
      if (userId) {
        items = items.filter((i) => i.userId === userId);
      }
    }

    // Apply additional filters if present
    if (options.FilterExpression && options.ExpressionAttributeValues) {
      for (const [key, val] of Object.entries(options.ExpressionAttributeValues)) {
        const fieldName = key.replace(':', '');
        if (fieldName !== 'email' && fieldName !== 'donorId' && fieldName !== 'status' && fieldName !== 'ngoId' && fieldName !== 'donationId') {
          items = items.filter((i) => i[fieldName] === val);
        }
      }
    }

    return items;
  }

  async scan(tableName, options = {}) {
    const table = this.getTable(tableName);
    let items = Array.from(table.values());

    if (options.FilterExpression && options.ExpressionAttributeValues) {
      for (const [key, val] of Object.entries(options.ExpressionAttributeValues)) {
        const fieldName = key.replace(':', '');
        items = items.filter((i) => i[fieldName] === val);
      }
    }

    return items;
  }
}

export const localStore = new LocalStore();

// Initialize real AWS DynamoDB Document Client when in AWS or when credentials exist
function getDocClient() {
  if (docClient) return docClient;
  if (!isLambda && !hasAwsCredentials && config.offlineMode) {
    return null; // Local mock store active
  }

  try {
    const rawClient = new DynamoDBClient({
      region: config.region,
    });
    docClient = DynamoDBDocumentClient.from(rawClient, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertEmptyValues: true,
      },
    });
    console.log(`[DynamoDB] Initialized client for region: ${config.region}`);
    return docClient;
  } catch (err) {
    console.warn('[DynamoDB] Failed to initialize AWS DynamoDB client, falling back to local store:', err.message);
    return null;
  }
}

export const db = {
  async get(tableName, key) {
    const client = getDocClient();
    if (!client) {
      return await localStore.get(tableName, key);
    }
    try {
      const command = new GetCommand({ TableName: tableName, Key: key });
      const response = await client.send(command);
      return response.Item || null;
    } catch (err) {
      console.error(`[DynamoDB] GetItem error on table ${tableName}:`, err.message);
      if (!isLambda) {
        console.warn(`[DynamoDB] Falling back to local store for ${tableName}`);
        return await localStore.get(tableName, key);
      }
      throw err;
    }
  },

  async put(tableName, item) {
    const client = getDocClient();
    if (!client) {
      return await localStore.put(tableName, item);
    }
    try {
      const command = new PutCommand({ TableName: tableName, Item: item });
      await client.send(command);
      return item;
    } catch (err) {
      console.error(`[DynamoDB] PutItem error on table ${tableName}:`, err.message);
      if (!isLambda) {
        console.warn(`[DynamoDB] Falling back to local store for ${tableName}`);
        return await localStore.put(tableName, item);
      }
      throw err;
    }
  },

  async delete(tableName, key) {
    const client = getDocClient();
    if (!client) {
      return await localStore.delete(tableName, key);
    }
    try {
      const command = new DeleteCommand({ TableName: tableName, Key: key });
      await client.send(command);
      return true;
    } catch (err) {
      console.error(`[DynamoDB] DeleteItem error on table ${tableName}:`, err.message);
      if (!isLambda) {
        return await localStore.delete(tableName, key);
      }
      throw err;
    }
  },

  async query(tableName, options = {}) {
    const client = getDocClient();
    if (!client) {
      return await localStore.query(tableName, options);
    }
    try {
      const command = new QueryCommand({ TableName: tableName, ...options });
      const response = await client.send(command);
      return response.Items || [];
    } catch (err) {
      console.error(`[DynamoDB] Query error on table ${tableName} (Index: ${options.IndexName}):`, err.message);
      // If GSI does not exist or index is still creating, try scanning with filter as fallback
      if (err.name === 'ValidationException' || err.name === 'ResourceNotFoundException') {
        console.warn(`[DynamoDB] Retrying as scan with filter due to index error:`, err.message);
        try {
          return await this.scan(tableName, {
            FilterExpression: options.KeyConditionExpression,
            ExpressionAttributeNames: options.ExpressionAttributeNames,
            ExpressionAttributeValues: options.ExpressionAttributeValues,
          });
        } catch (scanErr) {
          console.error(`[DynamoDB] Scan fallback failed:`, scanErr.message);
        }
      }
      if (!isLambda) {
        return await localStore.query(tableName, options);
      }
      throw err;
    }
  },

  async scan(tableName, options = {}) {
    const client = getDocClient();
    if (!client) {
      return await localStore.scan(tableName, options);
    }
    try {
      const command = new ScanCommand({ TableName: tableName, ...options });
      const response = await client.send(command);
      return response.Items || [];
    } catch (err) {
      console.error(`[DynamoDB] Scan error on table ${tableName}:`, err.message);
      if (!isLambda) {
        return await localStore.scan(tableName, options);
      }
      throw err;
    }
  },
};
