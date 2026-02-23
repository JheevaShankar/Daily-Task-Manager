const User = require('../models/User');

/**
 * User Repository Layer
 * Handles all database operations for users
 */
class UserRepository {
  /**
   * Find user by email
   */
  async findByEmail(email) {
    return await User.findOne({ email }).select('+password');
  }

  /**
   * Find user by ID
   */
  async findById(userId) {
    return await User.findById(userId);
  }

  /**
   * Find user by ID (lean)
   */
  async findByIdLean(userId) {
    return await User.findById(userId).lean();
  }

  /**
   * Create new user
   */
  async create(userData) {
    return await User.create(userData);
  }

  /**
   * Update user by ID
   */
  async updateById(userId, updateData) {
    return await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Delete user by ID
   */
  async deleteById(userId) {
    return await User.findByIdAndDelete(userId);
  }

  /**
   * Check if email exists
   */
  async emailExists(email) {
    const user = await User.findOne({ email }).lean();
    return !!user;
  }

  /**
   * Get all users (for admin)
   */
  async findAll(filters = {}) {
    return await User.find(filters).select('-password').lean();
  }

  /**
   * Count users
   */
  async count(filters = {}) {
    return await User.countDocuments(filters);
  }

  /**
   * Update user password
   */
  async updatePassword(userId, newPassword) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    user.password = newPassword;
    await user.save();
    return user;
  }
}

module.exports = new UserRepository();
