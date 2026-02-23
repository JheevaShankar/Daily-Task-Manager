const userRepository = require('../repositories/userRepository');
const jwt = require('jsonwebtoken');

/**
 * Auth Service Layer
 * Contains business logic for authentication and user operations
 */
class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  }

  /**
   * Register a new user
   */
  async register(userData) {
    const { name, email, password, role } = userData;

    // Check if user already exists
    const userExists = await userRepository.emailExists(email);
    if (userExists) {
      const error = new Error('User with this email already exists');
      error.statusCode = 400;
      throw error;
    }

    // Create user
    const user = await userRepository.create({
      name,
      email,
      password,
      role: role || 'user',
    });

    // Generate token
    const token = this.generateToken(user._id);

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Login user
   */
  async login(credentials) {
    const { email, password } = credentials;

    // Find user by email
    const user = await userRepository.findByEmail(email);

    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    // Verify password
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    // Generate token
    const token = this.generateToken(user._id);

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    const user = await userRepository.findByIdLean(userId);

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      team: user.team,
      emailNotifications: user.emailNotifications,
      browserNotifications: user.browserNotifications,
      createdAt: user.createdAt,
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    // Don't allow updating password or email through this method
    delete updateData.password;
    delete updateData.email;

    const user = await userRepository.updateById(userId, updateData);

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      team: user.team,
      emailNotifications: user.emailNotifications,
      browserNotifications: user.browserNotifications,
    };
  }

  /**
   * Change password
   */
  async changePassword(userId, oldPassword, newPassword) {
    const user = await userRepository.findByEmail(
      (await userRepository.findById(userId)).email
    );

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Verify old password
    const isPasswordMatch = await user.matchPassword(oldPassword);
    if (!isPasswordMatch) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    // Update password
    await userRepository.updatePassword(userId, newPassword);

    return { message: 'Password updated successfully' };
  }

  /**
   * Verify token and get user
   */
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await userRepository.findById(decoded.id);

      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      const err = new Error('Invalid or expired token');
      err.statusCode = 401;
      throw err;
    }
  }
}

module.exports = new AuthService();
