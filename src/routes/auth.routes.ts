import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { signupSchema, loginSchema, resetPasswordSchema, updatePasswordSchema } from '../utils/schemas';

const router = Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);
router.post('/forgot-password', validate(resetPasswordSchema), authController.forgotPassword);
router.post('/update-password', authenticate, validate(updatePasswordSchema), authController.updatePassword);
router.get('/me', authenticate, authController.getMe);

export default router;
