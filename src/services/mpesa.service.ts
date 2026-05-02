import axios from 'axios';
import dotenv from 'dotenv';
import logger from '../config/logger';

dotenv.config();

export class MpesaService {
  private static consumerKey = process.env.MPESA_CONSUMER_KEY;
  private static consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  private static shortCode = process.env.MPESA_SHORTCODE;
  private static passkey = process.env.MPESA_PASSKEY;
  private static callbackUrl = process.env.MPESA_CALLBACK_URL;

  private static getBaseUrl() {
    return process.env.NODE_ENV === 'production'
      ? 'https://api.safaricom.co.ke'
      : 'https://sandbox.safaricom.co.ke';
  }

  static async getAccessToken(): Promise<string> {
    const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
    try {
      const response = await axios.get(`${this.getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: { Authorization: `Basic ${auth}` },
      });
      return response.data.access_token;
    } catch (error: any) {
      logger.error(`Mpesa Auth Error: ${error.message}`);
      throw new Error('Failed to generate M-Pesa access token');
    }
  }

  static async initiateStkPush(phoneNumber: string, amount: number, accountReference: string) {
    const accessToken = await this.getAccessToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(`${this.shortCode}${this.passkey}${timestamp}`).toString('base64');

    const payload = {
      BusinessShortCode: this.shortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(amount),
      PartyA: phoneNumber,
      PartyB: this.shortCode,
      PhoneNumber: phoneNumber,
      CallBackURL: this.callbackUrl,
      AccountReference: accountReference,
      TransactionDesc: 'BuildCost Premium Report',
    };

    try {
      const response = await axios.post(`${this.getBaseUrl()}/mpesa/stkpush/v1/processrequest`, payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return response.data;
    } catch (error: any) {
      logger.error(`Mpesa STK Push Error: ${error.message}`);
      throw new Error('Failed to initiate STK Push');
    }
  }
}
