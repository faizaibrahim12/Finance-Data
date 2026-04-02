import express from 'express';
import {
  getWhitelistedIPs,
  addIPToWhitelist,
  updateIPWhitelist,
  deleteIPFromWhitelist,
  deactivateIP,
  activateIP,
  checkCurrentIP
} from '../controllers/ipController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { logIP } from '../middleware/ipMiddleware.js';

const router = express.Router();

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Log IP for all requests
router.use(logIP);

// Routes
router.get('/', getWhitelistedIPs);
router.get('/check', checkCurrentIP);
router.post('/', addIPToWhitelist);
router.put('/:id', updateIPWhitelist);
router.delete('/:id', deleteIPFromWhitelist);
router.patch('/:id/deactivate', deactivateIP);
router.patch('/:id/activate', activateIP);

export default router;
