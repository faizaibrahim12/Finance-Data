import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserStatus,
  getUserStats
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, canManageUsers } from '../middleware/roleMiddleware.js';
import { validateUpdateUser, validateIdParam, handleValidationErrors } from '../middleware/validationMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(canManageUsers);

// Get user statistics
router.get('/stats', getUserStats);

// Get all users
router.get('/', getAllUsers);

// Get user by ID
router.get('/:id', validateIdParam, getUserById);

// Update user
router.put('/:id', validateIdParam, validateUpdateUser, updateUser);

// Update user status
router.patch('/:id/status', validateIdParam, handleValidationErrors, updateUserStatus);

// Delete user
router.delete('/:id', validateIdParam, deleteUser);

export default router;
