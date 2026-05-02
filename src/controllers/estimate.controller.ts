import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { EstimateService } from '../services/estimate.service';
import logger from '../config/logger';

export const createEstimate = async (req: AuthRequest, res: Response) => {
  try {
    // Calculate estimate (no Supabase needed for calculation)
    const result = await EstimateService.calculateEstimate(req.body);
    
    // Return the estimate immediately
    res.status(200).json({
      success: true,
      data: result,
      input: req.body
    });
  } catch (error: any) {
    logger.error(`Estimate Controller Error: ${error.message}`);
    res.status(500).json({ error: 'Failed to generate estimate' });
  }
};

export const getEstimates = async (req: AuthRequest, res: Response) => {
  res.status(200).json({ message: 'List estimates - Supabase not configured' });
};

export const getEstimateById = async (req: AuthRequest, res: Response) => {
  res.status(200).json({ message: 'Get estimate by ID - Supabase not configured' });
};

export const deleteEstimate = async (req: AuthRequest, res: Response) => {
  res.status(200).json({ message: 'Delete estimate - Supabase not configured' });
};

export const downloadReport = async (req: AuthRequest, res: Response) => {
  res.status(200).json({ message: 'Download report - Premium feature requires payment' });
};