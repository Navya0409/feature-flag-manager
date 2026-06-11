import express from 'express';
import * as sdkController from '../controllers/sdkController.js';

const router = express.Router();

router.get('/evaluate/:flagKey', sdkController.evaluateFlagSdk);

export default router;
