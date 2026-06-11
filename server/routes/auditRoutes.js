import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import * as auditController from '../controllers/auditController.js';

const router = express.Router();

router.get('/flags/:key/audit', auditController.getFlagAudit);
router.get('/', requireAuth, requireRole('admin'), auditController.getGlobalAudit);

export default router;
