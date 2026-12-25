import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from './config.js';

export const auth = {
  /**
   * Hashes a plain password using bcrypt.
   */
  async hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  },

  /**
   * Verifies plain password against hashed password.
   */
  async verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash);
  },

  /**
   * Generates a signed JWT access token.
   */
  generateToken(user) {
    const payload = {
      userId: user.userId,
      email: user.email,
      role: user.role,
      name: user.name,
      organization: user.organization || '',
    };
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  },

  /**
   * Verifies a JWT access token and returns the decoded payload.
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (err) {
      return null;
    }
  },

  /**
   * Extracts Bearer token from Authorization header.
   */
  extractToken(headers = {}) {
    const authHeader = headers.authorization || headers.Authorization;
    if (!authHeader) return null;
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
      return parts[1];
    }
    return null;
  },

  /**
   * Authenticates incoming request from headers.
   */
  authenticate(headers = {}) {
    const token = this.extractToken(headers);
    if (!token) return null;
    return this.verifyToken(token);
  },
};
