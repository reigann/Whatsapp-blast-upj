import { Router } from 'express';
import * as contactController from '../controllers/contact.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Contact Routes (Protected)
 */

router.use(authMiddleware); // All contact routes require authentication

// Contact Group routes
router.post('/groups', contactController.createContactGroup);
router.get('/groups', contactController.getContactGroups);
router.get('/groups/:id', contactController.getContactGroupById);
router.delete('/groups/:id', contactController.deleteContactGroup);

// Contact import/management routes
router.post('/import', contactController.importContacts);
router.post('/add-to-campaign', contactController.addContactsToCampaign);
router.get('/', contactController.getContacts);

export default router;
