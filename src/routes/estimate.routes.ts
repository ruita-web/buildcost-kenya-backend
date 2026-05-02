import { Router } from 'express';
import * as estimateController from '../controllers/estimate.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { estimateSchema } from '../utils/schemas';

const router = Router();

// Allow public access for simple calculations, but use authenticate to identify user if token is present
router.post('/', validate(estimateSchema), (req, res, next) => {
  if (req.headers.authorization) {
    return authenticate(req, res, next);
  }
  next();
}, estimateController.createEstimate);

router.get('/', authenticate, estimateController.getEstimates);
router.get('/:id', authenticate, estimateController.getEstimateById);
router.get('/:id/download', authenticate, estimateController.downloadReport);
router.delete('/:id', authenticate, estimateController.deleteEstimate);

export default router;
