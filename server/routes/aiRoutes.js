import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as aiController from '../controllers/aiController.js';

const router = express.Router();

router.post('/suggest-name', requireAuth, aiController.suggestFlagName);
router.post('/stale-flags', requireAuth, aiController.analyzeStaleFlags);
router.post('/impact', requireAuth, aiController.analyzeImpactAction);

export default router;
