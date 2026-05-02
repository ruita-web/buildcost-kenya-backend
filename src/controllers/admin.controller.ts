import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabaseAdmin } from '../config/supabase';
import logger from '../config/logger';

export const updatePricingRule = async (req: AuthRequest, res: Response) => {
  const { category, label, multiplier, fixed_cost } = req.body;

  try {
    const { data, error } = await supabaseAdmin
      .from('pricing_rules')
      .upsert({ category, label, multiplier, fixed_cost }, { onConflict: 'category,label' })
      .select();

    if (error) throw error;

    res.status(200).json({ message: 'Pricing rule updated', data });
  } catch (error: any) {
    logger.error(`Admin Pricing Update Error: ${error.message}`);
    res.status(500).json({ error: 'Failed to update pricing rule' });
  }
};

export const getAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const { data: estimatesCount, error: estError } = await supabaseAdmin
      .from('estimates')
      .select('id', { count: 'exact', head: true });

    const { data: totalRevenue, error: revError } = await supabaseAdmin
      .from('payments')
      .select('amount')
      .eq('status', 'completed');

    if (estError || revError) throw estError || revError;

    const revenue = totalRevenue?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

    res.status(200).json({
      total_estimates: estimatesCount,
      total_revenue: revenue,
    });
  } catch (error: any) {
    logger.error(`Admin Analytics Error: ${error.message}`);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};
