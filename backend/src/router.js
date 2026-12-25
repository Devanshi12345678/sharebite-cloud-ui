import { auth } from './auth.js';
import { authController } from './controllers/authController.js';
import { donationController } from './controllers/donationController.js';
import { requestController } from './controllers/requestController.js';
import { adminController } from './controllers/adminController.js';
import { notificationController } from './controllers/notificationController.js';

export async function handleRequest({ method, path, headers = {}, queryParams = {}, body = null }) {
  const normMethod = method.toUpperCase();
  // Strip stage or trailing slashes, e.g. /prod/api/donations -> /api/donations
  let normPath = path.replace(/^\/[a-zA-Z0-9_-]+(?=\/api)/, '');
  if (!normPath.startsWith('/api') && normPath.includes('/api')) {
    normPath = normPath.substring(normPath.indexOf('/api'));
  }
  normPath = normPath.replace(/\/+$/, '') || '/';

  // Handle CORS Preflight
  if (normMethod === 'OPTIONS') {
    return {
      status: 200,
      headers: getCorsHeaders(),
      data: { status: 'preflight-ok' },
    };
  }

  // Parse Body if string
  let parsedBody = body;
  if (typeof body === 'string' && body.trim()) {
    try {
      parsedBody = JSON.parse(body);
    } catch (e) {
      return {
        status: 400,
        headers: getCorsHeaders(),
        data: { error: 'Malformed JSON payload in request body' },
      };
    }
  }
  parsedBody = parsedBody || {};

  // Extract authentication token
  const currentUser = auth.authenticate(headers);

  try {
    let result = null;

    // Health check
    if (normMethod === 'GET' && (normPath === '/api/health' || normPath === '/')) {
      return {
        status: 200,
        headers: getCorsHeaders(),
        data: {
          service: 'ShareBite Cloud API',
          status: 'healthy',
          timestamp: new Date().toISOString(),
          cloudServices: ['Lambda', 'API Gateway', 'DynamoDB', 'S3', 'SNS', 'CloudWatch'],
        },
      };
    }

    // ==========================================
    // AUTHENTICATION ROUTES
    // ==========================================
    if (normMethod === 'POST' && normPath === '/api/auth/register') {
      result = await authController.register(parsedBody);
    } else if (normMethod === 'POST' && normPath === '/api/auth/login') {
      result = await authController.login(parsedBody);
    } else if (normMethod === 'GET' && normPath === '/api/auth/me') {
      result = await authController.getMe(currentUser);
    } else if (normMethod === 'PUT' && normPath === '/api/auth/profile') {
      result = await authController.updateProfile(currentUser, parsedBody);
    } else if (normMethod === 'POST' && normPath === '/api/auth/seed-admin') {
      result = await authController.seedAdmin(parsedBody);
    }

    // ==========================================
    // DONATION ROUTES
    // ==========================================
    else if (normMethod === 'POST' && normPath === '/api/donations/upload-url') {
      result = await donationController.getUploadUrl(currentUser, parsedBody);
    } else if (normMethod === 'POST' && normPath === '/api/donations') {
      result = await donationController.createDonation(currentUser, parsedBody);
    } else if (normMethod === 'GET' && normPath === '/api/donations') {
      result = await donationController.listDonations(queryParams);
    } else if (normMethod === 'GET' && normPath === '/api/donations/my') {
      result = await donationController.getMyDonations(currentUser);
    } else if (normMethod === 'GET' && normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/)) {
      const match = normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/);
      result = await donationController.getDonationById(match[1]);
    } else if (normMethod === 'PUT' && normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/)) {
      const match = normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/);
      result = await donationController.updateDonation(currentUser, match[1], parsedBody);
    } else if (normMethod === 'DELETE' && normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/)) {
      const match = normPath.match(/^\/api\/donations\/([a-zA-Z0-9_-]+)$/);
      result = await donationController.deleteDonation(currentUser, match[1]);
    }

    // ==========================================
    // REQUEST & DISTRIBUTION ROUTES
    // ==========================================
    else if (normMethod === 'POST' && normPath === '/api/requests') {
      result = await requestController.createRequest(currentUser, parsedBody);
    } else if (normMethod === 'GET' && normPath === '/api/requests/my') {
      result = await requestController.getMyRequests(currentUser);
    } else if (normMethod === 'GET' && normPath === '/api/requests/donor') {
      result = await requestController.getDonorRequests(currentUser);
    } else if (normMethod === 'PATCH' && normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/accept$/)) {
      const match = normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/accept$/);
      result = await requestController.acceptRequest(currentUser, match[1]);
    } else if (normMethod === 'PATCH' && normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/reject$/)) {
      const match = normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/reject$/);
      result = await requestController.rejectRequest(currentUser, match[1]);
    } else if (normMethod === 'PATCH' && normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/status$/)) {
      const match = normPath.match(/^\/api\/requests\/([a-zA-Z0-9_-]+)\/status$/);
      result = await requestController.updateProgress(currentUser, match[1], parsedBody);
    }

    // ==========================================
    // NOTIFICATION ROUTES
    // ==========================================
    else if (normMethod === 'GET' && normPath === '/api/notifications') {
      result = await notificationController.listNotifications(currentUser);
    } else if (normMethod === 'PATCH' && normPath.match(/^\/api\/notifications\/([a-zA-Z0-9_-]+)\/read$/)) {
      const match = normPath.match(/^\/api\/notifications\/([a-zA-Z0-9_-]+)\/read$/);
      result = await notificationController.markRead(currentUser, match[1]);
    }

    // ==========================================
    // ADMINISTRATOR ROUTES
    // ==========================================
    else if (normMethod === 'GET' && normPath === '/api/admin/stats') {
      result = await adminController.getStats(currentUser);
    } else if (normMethod === 'GET' && normPath === '/api/admin/users') {
      result = await adminController.getUsers(currentUser);
    } else if (normMethod === 'PATCH' && normPath.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)\/status$/)) {
      const match = normPath.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)\/status$/);
      result = await adminController.updateUserStatus(currentUser, match[1], parsedBody);
    } else if (normMethod === 'GET' && normPath === '/api/admin/donations') {
      result = await adminController.getAllDonations(currentUser);
    } else if (normMethod === 'DELETE' && normPath.match(/^\/api\/admin\/donations\/([a-zA-Z0-9_-]+)$/)) {
      const match = normPath.match(/^\/api\/admin\/donations\/([a-zA-Z0-9_-]+)$/);
      result = await adminController.deleteDonation(currentUser, match[1]);
    } else if (normMethod === 'GET' && normPath === '/api/admin/requests') {
      result = await adminController.getAllRequests(currentUser);
    }

    // 404 Route Not Found
    else {
      return {
        status: 404,
        headers: getCorsHeaders(),
        data: {
          error: `Endpoint not found: [${normMethod}] ${normPath}`,
          availableEndpoints: [
            'POST /api/auth/register',
            'POST /api/auth/login',
            'GET /api/auth/me',
            'GET /api/donations',
            'POST /api/donations',
            'POST /api/requests',
            'GET /api/admin/stats',
          ],
        },
      };
    }

    return {
      status: result.status || 200,
      headers: { ...getCorsHeaders(), ...(result.headers || {}) },
      data: result.data,
    };
  } catch (err) {
    console.error(`[Router Error] Unhandled exception on [${normMethod}] ${normPath}:`, err);
    return {
      status: 500,
      headers: getCorsHeaders(),
      data: {
        error: 'Internal Server Error',
        message: err.message,
      },
    };
  }
}

function getCorsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Content-Type': 'application/json',
  };
}
