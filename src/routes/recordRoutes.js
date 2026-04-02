import express from 'express';
import {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
  getRecordsByCategory
} from '../controllers/recordController.js';
import { protect } from '../middleware/authMiddleware.js';
import { canViewRecords, canCreateRecords, canModifyRecords } from '../middleware/roleMiddleware.js';
import {
  validateCreateRecord,
  validateUpdateRecord,
  validateIdParam,
  validateRecordFilters
} from '../middleware/validationMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Routes that require view permission (all authenticated users)
router.get('/', validateRecordFilters, canViewRecords, getRecords);
router.get('/category/:category', canViewRecords, getRecordsByCategory);
router.get('/:id', validateIdParam, canViewRecords, getRecordById);

// Routes that require create permission (analyst, admin)
router.post('/', canCreateRecords, validateCreateRecord, createRecord);

// Routes that require modify permission (admin only)
router.put('/:id', validateIdParam, validateUpdateRecord, canModifyRecords, updateRecord);
router.delete('/:id', validateIdParam, canModifyRecords, deleteRecord);

export default router;
