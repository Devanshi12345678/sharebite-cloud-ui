// Central backend configuration with environment variable defaults
export const config = {
  // AWS Environment
  region: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1',
  
  // DynamoDB Table Names
  tables: {
    users: process.env.TABLE_USERS || 'sharebite-users',
    donations: process.env.TABLE_DONATIONS || 'sharebite-donations',
    requests: process.env.TABLE_REQUESTS || 'sharebite-requests',
    notifications: process.env.TABLE_NOTIFICATIONS || 'sharebite-notifications',
  },

  // S3 Configuration
  s3: {
    bucketName: process.env.S3_BUCKET_NAME || 'sharebite-food-images',
    presignedUrlExpirySeconds: parseInt(process.env.S3_URL_EXPIRY || '300', 10), // 5 minutes
  },

  // SNS Topic ARN
  sns: {
    topicArn: process.env.SNS_TOPIC_ARN || '',
  },

  // Security / JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'sharebite-cloud-computing-secure-jwt-secret-key-2025',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  // Admin Setup Secret
  adminSecret: process.env.ADMIN_SECRET_KEY || 'sharebite-admin-setup-secret-7cs103',

  // Local/offline mock database mode if running without AWS access
  offlineMode: process.env.OFFLINE_MODE === 'true' || (!process.env.AWS_LAMBDA_FUNCTION_NAME && !process.env.AWS_ACCESS_KEY_ID),
};
