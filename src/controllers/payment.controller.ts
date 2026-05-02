import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { MpesaService } from '../services/mpesa.service';
import { supabase } from '../config/supabase';
import logger from '../config/logger';

export const payForPremium = async (req: AuthRequest, res: Response) => {
  const { estimateId, phoneNumber } = req.body;
  const userId = req.user?.id;

  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    // 1. Check if estimate exists and belongs to user
    const { data: estimate, error: estError } = await supabase
      .from('estimates')
      .select('total_cost')
      .eq('id', estimateId)
      .eq('user_id', userId)
      .single();

    if (estError || !estimate) {
      return res.status(404).json({ error: 'Estimate not found' });
    }

    // 2. Fixed price for premium report (e.g., 500 KES)
    const premiumPrice = 500;

    // 3. Initiate STK Push
    const stkResponse = await MpesaService.initiateStkPush(
      phoneNumber,
      premiumPrice,
      `EST-${estimateId.slice(0, 8)}`
    );

    // 4. Log payment attempt
    const { error: payError } = await supabase.from('payments').insert({
      user_id: userId,
      estimate_id: estimateId,
      amount: premiumPrice,
      status: 'pending',
      checkout_request_id: stkResponse.CheckoutRequestID,
    });

    if (payError) logger.error(`Payment Logging Error: ${payError.message}`);

    res.status(200).json({
      message: 'STK Push initiated. Please enter your M-Pesa PIN on your phone.',
      checkoutRequestId: stkResponse.CheckoutRequestID,
    });
  } catch (error: any) {
    logger.error(`Pay For Premium Error: ${error.message}`);
    res.status(500).json({ error: 'Failed to initiate payment' });
  }
};

export const mpesaCallback = async (req: Request, res: Response) => {
  const { Body } = req.body;
  logger.info(`Mpesa Callback Received: ${JSON.stringify(Body)}`);

  try {
    const stkCallback = Body.stkCallback;
    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const resultCode = stkCallback.ResultCode;

    if (resultCode === 0) {
      // Success
      const callbackMetadata = stkCallback.CallbackMetadata.Item;
      const amount = callbackMetadata.find((item: any) => item.Name === 'Amount').Value;
      const receipt = callbackMetadata.find((item: any) => item.Name === 'MpesaReceiptNumber').Value;

      // Update payment record
      const { data: payment, error: payError } = await supabase
        .from('payments')
        .update({
          status: 'completed',
          mpesa_receipt_number: receipt,
          updated_at: new Date().toISOString(),
        })
        .eq('checkout_request_id', checkoutRequestId)
        .select()
        .single();

      if (payError) throw payError;

      // Unlock premium report
      const { error: estError } = await supabase
        .from('estimates')
        .update({ is_premium: true })
        .eq('id', payment.estimate_id);

      if (estError) throw estError;

      logger.info(`Payment successful for CheckoutRequestID: ${checkoutRequestId}`);
    } else {
      // Failure
      await supabase
        .from('payments')
        .update({ status: 'failed', updated_at: new Date().toISOString() })
        .eq('checkout_request_id', checkoutRequestId);
      
      logger.warn(`Payment failed for CheckoutRequestID: ${checkoutRequestId}. Code: ${resultCode}`);
    }

    res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (error: any) {
    logger.error(`Mpesa Callback Error: ${error.message}`);
    res.status(500).json({ ResultCode: 1, ResultDesc: 'Internal Server Error' });
  }
};
