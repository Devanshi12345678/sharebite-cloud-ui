import { handleRequest } from '../src/router.js';
import { seedDatabase } from '../scripts/seed.js';

async function runTests() {
  console.log('🧪 Starting ShareBite Backend API Automated Test Suite...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // Seed DB first
  await seedDatabase();

  // 1. Health check
  console.log('[Test Group 1: Health & System]');
  const healthRes = await handleRequest({ method: 'GET', path: '/api/health' });
  assert(healthRes.status === 200, 'GET /api/health returns 200 OK');
  assert(healthRes.data.status === 'healthy', 'Health check reports healthy status');

  // 2. Authentication - Seeded Accounts Login
  console.log('\n[Test Group 2: Authentication & Authorization]');
  const loginRes = await handleRequest({
    method: 'POST',
    path: '/api/auth/login',
    body: { email: 'donor@sharebite.org', password: 'Donor@123' },
  });
  assert(loginRes.status === 200, 'Donor login succeeds with 200');
  assert(!!loginRes.data.token, 'Donor login returns JWT token');
  const donorToken = loginRes.data.token;
  const donorHeaders = { authorization: `Bearer ${donorToken}` };

  // 2b. Test NGO Login
  const ngoLoginRes = await handleRequest({
    method: 'POST',
    path: '/api/auth/login',
    body: { email: 'ngo@sharebite.org', password: 'Ngo@123' },
  });
  assert(ngoLoginRes.status === 200, 'NGO login succeeds with 200');
  const ngoToken = ngoLoginRes.data.token;
  const ngoHeaders = { authorization: `Bearer ${ngoToken}` };

  // 2c. Test Admin Login
  const adminLoginRes = await handleRequest({
    method: 'POST',
    path: '/api/auth/login',
    body: { email: 'admin@sharebite.org', password: 'Admin@123' },
  });
  assert(adminLoginRes.status === 200, 'Admin login succeeds with 200');
  const adminToken = adminLoginRes.data.token;
  const adminHeaders = { authorization: `Bearer ${adminToken}` };

  // 2d. Test Invalid Password
  const badLogin = await handleRequest({
    method: 'POST',
    path: '/api/auth/login',
    body: { email: 'donor@sharebite.org', password: 'WrongPassword' },
  });
  assert(badLogin.status === 401, 'Invalid password is rejected with 401');

  // 2e. Test Register New User
  const testEmail = `volunteer_${Date.now()}@test.org`;
  const registerRes = await handleRequest({
    method: 'POST',
    path: '/api/auth/register',
    body: {
      email: testEmail,
      password: 'SecurePassword123',
      name: 'Test Volunteer',
      role: 'ngo',
      organization: 'Helping Hands Shelter',
    },
  });
  assert(registerRes.status === 201, 'New NGO user registration returns 201');
  assert(registerRes.data.user.role === 'ngo', 'Registered user assigned NGO role');

  // 2f. Prevent Admin Self-Registration
  const adminRegRes = await handleRequest({
    method: 'POST',
    path: '/api/auth/register',
    body: {
      email: 'hacker@test.org',
      password: 'HackerPassword123',
      name: 'Imposter Admin',
      role: 'admin',
    },
  });
  assert(adminRegRes.status === 403, 'Admin self-registration is blocked with 403');

  // 3. Donations Management
  console.log('\n[Test Group 3: Food Donations Management]');
  const listDonationsRes = await handleRequest({ method: 'GET', path: '/api/donations' });
  assert(listDonationsRes.status === 200, 'GET /api/donations returns 200');
  assert(Array.isArray(listDonationsRes.data), 'Donations response is an array');
  assert(listDonationsRes.data.length > 0, 'Donations list contains seeded food items');

  // 3b. S3 Presigned Upload URL
  const uploadUrlRes = await handleRequest({
    method: 'POST',
    path: '/api/donations/upload-url',
    headers: donorHeaders,
    body: { fileName: 'fresh-meal.png', fileType: 'image/png' },
  });
  assert(uploadUrlRes.status === 200, 'Presigned upload URL generation returns 200');
  assert(!!uploadUrlRes.data.uploadUrl, 'Presigned upload URL is present');
  assert(!!uploadUrlRes.data.key, 'S3 object key is generated');

  // 3c. Create Donation
  const createDonRes = await handleRequest({
    method: 'POST',
    path: '/api/donations',
    headers: donorHeaders,
    body: {
      foodName: 'Nutritious Vegetable Biryani',
      quantity: '40 servings',
      category: 'Cooked Meal',
      preparationDate: new Date().toISOString(),
      expiryDate: new Date(Date.now() + 86400000).toISOString(),
      description: 'Hot fragrant biryani with raita. Packed safely.',
      pickupAddress: 'Community Center, Hall 2, Delhi',
      pickupTime: 'Today by 9:00 PM',
      phoneNumber: '+91 98765 43210',
      imageUrl: uploadUrlRes.data.imageUrl,
      imageKey: uploadUrlRes.data.key,
    },
  });
  assert(createDonRes.status === 201, 'POST /api/donations returns 201 Created');
  const createdDonationId = createDonRes.data.donation.donationId;
  assert(!!createdDonationId, 'Created donation has a valid donationId');

  // 3d. Get Donor's Own Donations
  const myDonRes = await handleRequest({
    method: 'GET',
    path: '/api/donations/my',
    headers: donorHeaders,
  });
  assert(myDonRes.status === 200, 'GET /api/donations/my returns 200');
  assert(
    myDonRes.data.some((d) => d.donationId === createdDonationId),
    "Created donation is included in donor's personal list"
  );

  // 4. Request & Distribution Lifecycle
  console.log('\n[Test Group 4: Request & Distribution Lifecycle]');
  // 4a. NGO submits request
  const requestRes = await handleRequest({
    method: 'POST',
    path: '/api/requests',
    headers: ngoHeaders,
    body: {
      donationId: createdDonationId,
      orgName: 'Asha Children Foundation',
      phone: '+91 98111 22233',
      pickupNotes: 'Volunteer van arriving in 45 minutes.',
    },
  });
  assert(requestRes.status === 201, 'NGO submits donation request with 201');
  const createdRequestId = requestRes.data.request.requestId;

  // 4b. Prevent duplicate request by the same NGO
  const duplicateReq = await handleRequest({
    method: 'POST',
    path: '/api/requests',
    headers: ngoHeaders,
    body: {
      donationId: createdDonationId,
      orgName: 'Asha Children Foundation',
    },
  });
  assert(duplicateReq.status === 400, 'Duplicate request by the same NGO is rejected with 400');

  // 4c. Donor views incoming requests
  const donorReqs = await handleRequest({
    method: 'GET',
    path: '/api/requests/donor',
    headers: donorHeaders,
  });
  assert(donorReqs.status === 200, 'Donor can view incoming requests');
  assert(
    donorReqs.data.some((r) => r.requestId === createdRequestId),
    'Incoming requests list contains the NGO request'
  );

  // 4d. Donor accepts request
  const acceptRes = await handleRequest({
    method: 'PATCH',
    path: `/api/requests/${createdRequestId}/accept`,
    headers: donorHeaders,
  });
  assert(acceptRes.status === 200, 'Donor accepts request with 200');
  assert(acceptRes.data.request.status === 'accepted', 'Request status updated to accepted');

  // 4e. NGO updates progress (picked up)
  const pickupRes = await handleRequest({
    method: 'PATCH',
    path: `/api/requests/${createdRequestId}/status`,
    headers: ngoHeaders,
    body: { collectionStatus: 'picked_up' },
  });
  assert(pickupRes.status === 200, 'NGO updates progress to picked_up');

  // 4f. NGO confirms distribution (completed)
  const completeRes = await handleRequest({
    method: 'PATCH',
    path: `/api/requests/${createdRequestId}/status`,
    headers: ngoHeaders,
    body: { status: 'completed', collectionStatus: 'distributed' },
  });
  assert(completeRes.status === 200, 'NGO confirms distribution with status completed');

  // 5. Administrator Functions & Analytics
  console.log('\n[Test Group 5: Administrator & Analytics]');
  // 5a. Non-admin blocked
  const nonAdminStats = await handleRequest({
    method: 'GET',
    path: '/api/admin/stats',
    headers: donorHeaders,
  });
  assert(nonAdminStats.status === 403, 'Non-admin access to admin stats blocked with 403');

  // 5b. Admin retrieves stats
  const adminStats = await handleRequest({
    method: 'GET',
    path: '/api/admin/stats',
    headers: adminHeaders,
  });
  assert(adminStats.status === 200, 'Admin retrieves platform stats with 200');
  assert(adminStats.data.totalDonations >= 4, 'Stats include all donations');
  assert(adminStats.data.activeDonors >= 1, 'Stats track active donors');
  assert(adminStats.data.activeNgos >= 1, 'Stats track active NGOs');
  assert(typeof adminStats.data.categoryDistribution === 'object', 'Category breakdown calculated');

  // 5c. Admin user management
  const usersRes = await handleRequest({
    method: 'GET',
    path: '/api/admin/users',
    headers: adminHeaders,
  });
  assert(usersRes.status === 200, 'Admin lists all users with 200');
  assert(usersRes.data.every((u) => !u.passwordHash), 'User password hashes are omitted');

  console.log(`\n======================================================`);
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`======================================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
