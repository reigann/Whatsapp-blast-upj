import { Router } from 'express';
import * as messageController from '../controllers/message.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Message Monitoring Routes (Protected)
 */

router.use(authMiddleware); // All message routes require authentication

router.get('/', messageController.getMessageLogs);
router.get('/campaign/:campaignId/stats', messageController.getCampaignMessageStats);
router.get('/queue/stats', messageController.getQueueStats);

export default router;
