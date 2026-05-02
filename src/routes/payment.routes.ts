import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/pay-premium', authenticate, paymentController.payForPremium);
router.post('/callback', paymentController.mpesaCallback);

export default router;
