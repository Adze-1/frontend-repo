import User from '../models/User.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');

    const transformedUsers = users.map(user => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    }));

    res.status(200).json(transformedUsers);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private (Admin, Officer)
export const getUserStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();

    res.status(200).json({
      totalUsers,
    });
  } catch (error) {
    next(error);
  }
};