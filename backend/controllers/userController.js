import User from '../models/User.js';
import Incident from '../models/Incident.js';
import {
  successResponse,
  errorResponse,
  paginateResponse,
} from '../utils/apiResponse.js';

/**
 * @desc    Get all users with search, filtering, and pagination
 * @route   GET /api/users
 * @access  Private (Admin only)
 */
export const getUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      department,
      status,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    if (role) query.role = role;
    if (department) query.department = department;
    if (status !== undefined && status !== '') {
      query.isActive = status === 'active' || status === 'true';
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }, { department: searchRegex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = { [sortBy]: sortOrder };

    const [users, total] = await Promise.all([
      User.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean(),
      User.countDocuments(query),
    ]);

    return paginateResponse(res, users, pageNum, limitNum, total, 'Users retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all active technicians (for assignment dropdown)
 * @route   GET /api/users/technicians
 * @access  Private (Admin & Technician)
 */
export const getTechnicians = async (req, res, next) => {
  try {
    const technicians = await User.find({
      role: { $in: ['technician', 'admin'] },
      isActive: true,
    })
      .select('name email role department avatar')
      .sort({ name: 1 })
      .lean();

    return successResponse(res, 200, 'Technicians retrieved successfully', technicians);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new user by Admin
 * @route   POST /api/users
 * @access  Private (Admin only)
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 400, 'A user with this email already exists.');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'reporter',
      department: department || 'General',
      phone: phone || '',
    });

    return successResponse(res, 201, 'User created successfully', {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user details
 * @route   PUT /api/users/:id
 * @access  Private (Admin only)
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, role, department, phone, isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Safeguard: Do not allow the last admin to change their role away from admin
    if (user.role === 'admin' && role && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return errorResponse(
          res,
          400,
          'Operation forbidden: Cannot demote the last remaining active administrator.'
        );
      }
    }

    if (name) user.name = name;
    if (role) user.role = role;
    if (department !== undefined) user.department = department;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;

    const updatedUser = await user.save();

    return successResponse(res, 200, 'User updated successfully', {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      department: updatedUser.department,
      phone: updatedUser.phone,
      isActive: updatedUser.isActive,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/users/:id/status
 * @access  Private (Admin only)
 */
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Safeguard: Cannot deactivate oneself
    if (req.user._id.toString() === id) {
      return errorResponse(res, 400, 'You cannot deactivate your own administrative account.');
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Safeguard: Cannot deactivate last active admin
    if (user.role === 'admin' && user.isActive) {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return errorResponse(
          res,
          400,
          'Operation forbidden: Cannot deactivate the last remaining active administrator.'
        );
      }
    }

    user.isActive = !user.isActive;
    await user.save();

    return successResponse(
      res,
      200,
      `User account ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      {
        _id: user._id,
        name: user.name,
        isActive: user.isActive,
      }
    );
  } catch (error) {
    next(error);
  }
};
