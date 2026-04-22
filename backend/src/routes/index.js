import { Router } from 'express';
import authRoutes from './auth.routes.js';
import campaignRoutes from './campaign.routes.js';
import templateRoutes from './template.routes.js';
import contactRoutes from './contact.routes.js';
import messageRoutes from './message.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

/**
 * API Routes
 */

router.use('/auth', authRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/templates', templateRoutes);
router.use('/contacts', contactRoutes);
router.use('/messages', messageRoutes);
router.use('/dashboard', dashboardRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
  });
});

export default router;
