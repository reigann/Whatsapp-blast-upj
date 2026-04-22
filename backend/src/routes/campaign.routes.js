import { Router } from 'express';
import * as campaignController from '../controllers/campaign.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Campaign Routes (Protected)
 */

router.use(authMiddleware); // All campaign routes require authentication

router.post('/', campaignController.createCampaign);
router.get('/', campaignController.getCampaigns);
router.get('/:id', campaignController.getCampaginById);
router.patch('/:id', campaignController.updateCampaign);
router.post('/:id/start', campaignController.startCampaign);
router.post('/:id/pause', campaignController.pauseCampaign);
router.post('/:id/resume', campaignController.resumeCampaign);
router.delete('/:id', campaignController.deleteCampaign);

export default router;
