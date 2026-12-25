/**
 * ShareBite Cloud REST API Client
 * Decoupled client communicating with AWS API Gateway / Lambda backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Helper to retrieve stored JWT access token
export function getAuthToken() {
  return localStorage.getItem('sharebite_token') || '';
}

// Helper for standard authenticated headers
function getHeaders(contentType = 'application/json') {
  const headers = {};
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Unified fetch wrapper with error handling
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}${endpoint}`;
  const headers = { ...getHeaders(options.contentType), ...(options.headers || {}) };
  
  const config = {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMessage = data.error || data.message || `Request failed with status ${res.status}`;
      const err = new Error(errorMessage);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    if (err.status) throw err;
    console.error(`[API Network Error] ${options.method || 'GET'} ${url}:`, err.message);
    throw new Error(`Unable to connect to cloud backend at ${API_BASE_URL}. Ensure backend is running.`);
  }
}

export const api = {
  baseUrl: API_BASE_URL,

  // ==========================================
  // AUTHENTICATION
  // ==========================================
  async login(email, password) {
    return await request('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  async register(userData) {
    return await request('/api/auth/register', {
      method: 'POST',
      body: userData,
    });
  },

  async getProfile() {
    return await request('/api/auth/me');
  },

  async updateProfile(profileData) {
    return await request('/api/auth/profile', {
      method: 'PUT',
      body: profileData,
    });
  },

  // ==========================================
  // S3 IMAGE UPLOADS
  // ==========================================
  async getUploadUrl(fileName, fileType) {
    return await request('/api/donations/upload-url', {
      method: 'POST',
      body: { fileName, fileType },
    });
  },

  /**
   * Upload image file directly to Amazon S3 using Presigned PUT URL
   */
  async uploadImageToS3(file) {
    if (!file) return null;

    // 1. Request presigned upload URL from Lambda
    const presigned = await this.getUploadUrl(file.name, file.type);
    
    // If running in local mock mode without S3 bucket
    if (presigned.isMock || !presigned.uploadUrl.startsWith('http')) {
      console.log('[S3 Mock] Upload simulated for local file');
      return {
        imageUrl: presigned.imageUrl || URL.createObjectURL(file),
        imageKey: presigned.key,
      };
    }

    // 2. Upload directly to Amazon S3 via PUT request
    const s3Res = await fetch(presigned.uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file,
    });

    if (!s3Res.ok) {
      throw new Error(`Failed to upload image to S3 (status: ${s3Res.status})`);
    }

    return {
      imageUrl: presigned.imageUrl,
      imageKey: presigned.key,
    };
  },

  // ==========================================
  // FOOD DONATIONS
  // ==========================================
  async getDonations(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.status) query.append('status', params.status);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return await request(`/api/donations${queryString}`);
  },

  async getMyDonations() {
    return await request('/api/donations/my');
  },

  async getDonationById(id) {
    return await request(`/api/donations/${id}`);
  },

  async createDonation(donationData) {
    return await request('/api/donations', {
      method: 'POST',
      body: donationData,
    });
  },

  async updateDonation(id, updateData) {
    return await request(`/api/donations/${id}`, {
      method: 'PUT',
      body: updateData,
    });
  },

  async deleteDonation(id) {
    return await request(`/api/donations/${id}`, {
      method: 'DELETE',
    });
  },

  // ==========================================
  // NGO REQUESTS & DISTRIBUTION
  // ==========================================
  async createRequest(requestData) {
    return await request('/api/requests', {
      method: 'POST',
      body: requestData,
    });
  },

  async getMyRequests() {
    return await request('/api/requests/my');
  },

  async getDonorRequests() {
    return await request('/api/requests/donor');
  },

  async acceptRequest(requestId) {
    return await request(`/api/requests/${requestId}/accept`, {
      method: 'PATCH',
    });
  },

  async rejectRequest(requestId) {
    return await request(`/api/requests/${requestId}/reject`, {
      method: 'PATCH',
    });
  },

  async updateProgress(requestId, progressData) {
    return await request(`/api/requests/${requestId}/status`, {
      method: 'PATCH',
      body: progressData,
    });
  },

  // ==========================================
  // IN-APP NOTIFICATIONS
  // ==========================================
  async getNotifications() {
    return await request('/api/notifications');
  },

  async markNotificationRead(id) {
    return await request(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  // ==========================================
  // ADMINISTRATOR
  // ==========================================
  async getAdminStats() {
    return await request('/api/admin/stats');
  },

  async getAdminUsers() {
    return await request('/api/admin/users');
  },

  async toggleBlacklist(userId, currentStatus) {
    return await request(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: { isBlacklisted: !currentStatus },
    });
  },

  async getAdminDonations() {
    return await request('/api/admin/donations');
  },

  async deleteAdminDonation(id) {
    return await request(`/api/admin/donations/${id}`, {
      method: 'DELETE',
    });
  },

  async getAdminRequests() {
    return await request('/api/admin/requests');
  },
};
