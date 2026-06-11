import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import * as flagController from '../controllers/flagController.js';

const router = express.Router();

router.get('/', flagController.listFlags);
router.post('/', requireAuth, requireRole('admin', 'developer'), flagController.createFlag);
router.get('/:key', flagController.getFlag);
router.patch(
  '/:key',
  requireAuth,
  requireRole('admin', 'developer'),
  flagController.updateFlag,
);
router.delete('/:key', requireAuth, requireRole('admin'), flagController.deleteFlag);
router.patch(
  '/:key/toggle',
  requireAuth,
  requireRole('admin', 'developer'),
  flagController.toggleFlag,
);
router.patch(
  '/:key/rules',
  requireAuth,
  requireRole('admin', 'developer'),
  flagController.updateRules,
);

export default router;
