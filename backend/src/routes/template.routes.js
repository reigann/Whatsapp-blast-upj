import { Router } from 'express';
import * as templateController from '../controllers/template.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * Template Routes (Protected)
 */

router.use(authMiddleware); // All template routes require authentication

router.post('/', templateController.createTemplate);
router.get('/', templateController.getTemplates);
router.get('/:id', templateController.getTemplateById);
router.patch('/:id', templateController.updateTemplate);
router.post('/:id/approve', templateController.approveTemplate);
router.post('/:id/reject', templateController.rejectTemplate);
router.delete('/:id', templateController.deleteTemplate);

export default router;
