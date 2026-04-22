import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Dashboard Routes (Protected)
 */

router.use(authMiddleware); // All dashboard routes require authentication

router.get('/stats', dashboardController.getStats);
router.get('/campaign/:campaignId/metrics', dashboardController.getCampaignMetrics);
router.get('/campaign/:campaignId/trends', dashboardController.getMessageTrends);

export default router;
