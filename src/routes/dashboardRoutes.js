import express from 'express';
import {
  getDashboardSummary,
  getMonthlyTrends,
  getRecentActivity,
  getCategoryStats,
  getYearlySummary
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { canViewDashboard } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All dashboard routes require authentication and view permission
router.use(protect);
router.use(canViewDashboard);

router.get('/summary', getDashboardSummary);
router.get('/trends', getMonthlyTrends);
router.get('/recent-activity', getRecentActivity);
router.get('/categories', getCategoryStats);
router.get('/yearly-summary', getYearlySummary);

export default router;
