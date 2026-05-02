import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorizeAdmin);

router.post('/pricing-rules', adminController.updatePricingRule);
router.get('/analytics', adminController.getAnalytics);

export default router;
