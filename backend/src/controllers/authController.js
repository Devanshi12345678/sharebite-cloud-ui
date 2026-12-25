import { config } from '../config.js';
import { db } from '../db.js';
import { auth } from '../auth.js';

export const authController = {
  /**
   * User Registration (Donor or NGO)
   */
  async register(body) {
    const { email, password, name, role, phone, address, organization } = body;

    if (!email || !password || !name) {
      return { status: 400, data: { error: 'Email, password, and full name are required.' } };
    }

    if (password.length < 6) {
      return { status: 400, data: { error: 'Password must be at least 6 characters.' } };
    }

    const normalizedEmail = email.toLowerCase().trim();
    const assignedRole = role === 'ngo' || role === 'receiver' ? 'ngo' : 'donor';

    // Prevent public user from self-assigning admin role
    if (role === 'admin') {
      return { status: 403, data: { error: 'Administrator accounts cannot be created via public registration.' } };
    }

    // Check if user with this email already exists
    try {
      const existingUsers = await db.query(config.tables.users, {
        IndexName: 'email-index',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': normalizedEmail },
      });

      if (existingUsers && existingUsers.length > 0) {
        return { status: 409, data: { error: 'An account with this email already exists.' } };
      }
    } catch (err) {
      console.warn('[Auth] Email check fallback check:', err.message);
    }

    const passwordHash = await auth.hashPassword(password);
    const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();

    const newUser = {
      userId,
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: assignedRole,
      phone: phone || '',
      address: address || '',
      organization: assignedRole === 'ngo' ? (organization || name) : '',
      status: 'active',
      isBlacklisted: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.put(config.tables.users, newUser);

    const token = auth.generateToken(newUser);
    const { passwordHash: _, ...userProfile } = newUser;

    console.log(`[Auth] Registered new user: ${userProfile.email} (${userProfile.role})`);
    return {
      status: 201,
      data: {
        message: 'Account created successfully',
        token,
        user: userProfile,
      },
    };
  },

  /**
   * User Login (Donor, NGO, or Admin)
   */
  async login(body) {
    const { email, password } = body;

    if (!email || !password) {
      return { status: 400, data: { error: 'Email and password are required.' } };
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Query user by email
    let users = await db.query(config.tables.users, {
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': normalizedEmail },
    });

    // Fallback scan if GSI is not active
    if (!users || users.length === 0) {
      users = await db.scan(config.tables.users, {
        FilterExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': normalizedEmail },
      });
    }

    if (!users || users.length === 0) {
      return { status: 401, data: { error: 'Invalid email or password.' } };
    }

    const user = users[0];

    // Check account status
    if (user.isBlacklisted || user.status === 'suspended') {
      return {
        status: 403,
        data: { error: 'Your account has been suspended by the administrator.' },
      };
    }

    const isMatch = await auth.verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      return { status: 401, data: { error: 'Invalid email or password.' } };
    }

    const token = auth.generateToken(user);
    const { passwordHash: _, ...userProfile } = user;

    console.log(`[Auth] Successful login for: ${userProfile.email} (${userProfile.role})`);
    return {
      status: 200,
      data: {
        message: 'Login successful',
        token,
        user: userProfile,
      },
    };
  },

  /**
   * Get Current Authenticated User Profile
   */
  async getMe(currentUser) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const user = await db.get(config.tables.users, { userId: currentUser.userId });
    if (!user) {
      return { status: 404, data: { error: 'User record not found' } };
    }

    const { passwordHash: _, ...profile } = user;
    return { status: 200, data: profile };
  },

  /**
   * Update User Profile
   */
  async updateProfile(currentUser, body) {
    if (!currentUser) {
      return { status: 401, data: { error: 'Authentication required' } };
    }

    const user = await db.get(config.tables.users, { userId: currentUser.userId });
    if (!user) {
      return { status: 404, data: { error: 'User record not found' } };
    }

    const updated = {
      ...user,
      name: body.name !== undefined ? body.name : user.name,
      phone: body.phone !== undefined ? body.phone : user.phone,
      address: body.address !== undefined ? body.address : user.address,
      organization: body.organization !== undefined ? body.organization : user.organization,
      updatedAt: new Date().toISOString(),
    };

    await db.put(config.tables.users, updated);

    const { passwordHash: _, ...profile } = updated;
    return { status: 200, data: { message: 'Profile updated successfully', user: profile } };
  },

  /**
   * Seed / Reset Initial Administrator Account
   * Protected by ADMIN_SECRET_KEY
   */
  async seedAdmin(body) {
    const { secret, adminPassword = 'Admin@123' } = body;

    if (secret !== config.adminSecret) {
      return { status: 403, data: { error: 'Unauthorized: Invalid admin setup secret key.' } };
    }

    const adminEmail = 'admin@sharebite.org';
    const passwordHash = await auth.hashPassword(adminPassword);
    const now = new Date().toISOString();

    const adminUser = {
      userId: 'usr-admin-initial',
      email: adminEmail,
      passwordHash,
      name: 'System Administrator',
      role: 'admin',
      phone: '+91 90000 00001',
      address: 'Central Admin Headquarters',
      organization: 'ShareBite Platform Administration',
      status: 'active',
      isBlacklisted: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.put(config.tables.users, adminUser);
    const token = auth.generateToken(adminUser);
    const { passwordHash: _, ...profile } = adminUser;

    console.log(`[Admin] Initial administrator account initialized: ${adminEmail}`);
    return {
      status: 200,
      data: {
        message: 'Admin account initialized successfully',
        adminEmail,
        token,
        user: profile,
      },
    };
  },
};
