import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './config.js';

let s3Client = null;
const isLambda = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
const hasAwsCredentials = !!process.env.AWS_ACCESS_KEY_ID;

function getS3Client() {
  if (s3Client) return s3Client;
  if (!isLambda && !hasAwsCredentials && config.offlineMode) {
    return null;
  }
  try {
    s3Client = new S3Client({ region: config.region });
    return s3Client;
  } catch (err) {
    console.warn('[S3] Client initialization failed:', err.message);
    return null;
  }
}

export const s3Service = {
  /**
   * Generates a short-lived presigned URL for the frontend to upload a food image directly to S3.
   */
  async getPresignedUploadUrl(userId, fileName, contentType) {
    const sanitizedFileName = (fileName || 'food.jpg')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .toLowerCase();
    const objectKey = `donations/${userId || 'guest'}/${Date.now()}-${sanitizedFileName}`;
    const client = getS3Client();

    if (!client) {
      // Local fallback mock upload URL
      console.log(`[S3-Mock] Generated mock upload key: ${objectKey}`);
      return {
        uploadUrl: `mock://s3/${config.s3.bucketName}/${objectKey}`,
        key: objectKey,
        imageUrl: `https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80`,
        isMock: true,
      };
    }

    try {
      const command = new PutObjectCommand({
        Bucket: config.s3.bucketName,
        Key: objectKey,
        ContentType: contentType || 'image/jpeg',
      });

      const uploadUrl = await getSignedUrl(client, command, {
        expiresIn: config.s3.presignedUrlExpirySeconds,
      });

      // Construct regional S3 object URL
      const finalUrl = `https://${config.s3.bucketName}.s3.${config.region}.amazonaws.com/${objectKey}`;

      console.log(`[S3] Presigned upload URL created for key: ${objectKey}`);
      return {
        uploadUrl,
        key: objectKey,
        imageUrl: finalUrl,
        isMock: false,
      };
    } catch (err) {
      console.error('[S3] Presigned upload URL generation failed:', err.message);
      throw err;
    }
  },

  /**
   * Generates a short-lived presigned GET URL for viewing private food images.
   */
  async getPresignedDownloadUrl(objectKey) {
    if (!objectKey) return null;
    if (objectKey.startsWith('http://') || objectKey.startsWith('https://')) {
      return objectKey; // Already an absolute URL
    }

    const client = getS3Client();
    if (!client) {
      return `https://${config.s3.bucketName}.s3.${config.region}.amazonaws.com/${objectKey}`;
    }

    try {
      const command = new GetObjectCommand({
        Bucket: config.s3.bucketName,
        Key: objectKey,
      });
      return await getSignedUrl(client, command, { expiresIn: 3600 });
    } catch (err) {
      console.warn(`[S3] Presigned download URL failed for ${objectKey}, using standard URL:`, err.message);
      return `https://${config.s3.bucketName}.s3.${config.region}.amazonaws.com/${objectKey}`;
    }
  },
};
