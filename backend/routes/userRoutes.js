import express from 'express';
import {
  getUsers,
  getTechnicians,
  createUser,
  updateUser,
  toggleUserStatus,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import {
  createUserValidator,
  updateUserValidator,
} from '../validators/userValidator.js';

const router = express.Router();

router.use(protect);

// Endpoint for all authenticated users to retrieve technician list for assignment
router.get('/technicians', getTechnicians);

// Admin-only user management routes
router.use(authorizeRoles('admin'));

router.route('/')
  .get(getUsers)
  .post(createUserValidator, createUser);

router.route('/:id')
  .put(updateUserValidator, updateUser);

router.patch('/:id/status', toggleUserStatus);

export default router;
