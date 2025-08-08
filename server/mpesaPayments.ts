import axios from 'axios';

// M-Pesa API Configuration (Safaricom Kenya)
const MPESA_CONFIG = {
  baseURL: process.env.NODE_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke',
  consumerKey: process.env.MPESA_CONSUMER_KEY,
  consumerSecret: process.env.MPESA_CONSUMER_SECRET,
  businessShortCode: process.env.MPESA_SHORTCODE,
  passkey: process.env.MPESA_PASSKEY,
  callbackUrl: process.env.MPESA_CALLBACK_URL || 'https://your-app.replit.app/api/mpesa/callback',
  accountReference: 'GemPassion',
  transactionDesc: 'Gemstone Purchase',
};

interface MpesaPaymentRequest {
  amount: number; // Amount in cents
  phoneNumber: string; // Format: 254XXXXXXXXX
  orderId: string;
  description?: string;
}

interface MpesaPaymentResponse {
  success: boolean;
  merchantRequestID?: string;
  checkoutRequestID?: string;
  responseCode?: string;
  responseDescription?: string;
  customerMessage?: string;
  error?: string;
}

export class MpesaPaymentService {
  private async getAccessToken(): Promise<string> {
    try {
      if (!MPESA_CONFIG.consumerKey || !MPESA_CONFIG.consumerSecret) {
        throw new Error('M-Pesa credentials not configured');
      }

      const auth = Buffer.from(`${MPESA_CONFIG.consumerKey}:${MPESA_CONFIG.consumerSecret}`).toString('base64');
      
      const response = await axios.get(`${MPESA_CONFIG.baseURL}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      });

      if (!response.data.access_token) {
        throw new Error('No access token received from M-Pesa API');
      }

      return response.data.access_token;
    } catch (error: any) {
      console.error('M-Pesa access token generation failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw new Error(`Failed to get M-Pesa access token: ${error.response?.data?.errorMessage || error.message}`);
    }
  }

  private generatePassword(): { password: string; timestamp: string } {
    if (!MPESA_CONFIG.businessShortCode || !MPESA_CONFIG.passkey) {
      throw new Error('M-Pesa shortcode or passkey not configured');
    }

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(`${MPESA_CONFIG.businessShortCode}${MPESA_CONFIG.passkey}${timestamp}`).toString('base64');
    
    return { password, timestamp };
  }

  private formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters
    let cleanPhone = phone.replace(/\D/g, '');
    
    // Handle different phone number formats
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '254' + cleanPhone.slice(1);
    } else if (cleanPhone.startsWith('+254')) {
      cleanPhone = cleanPhone.slice(1);
    } else if (!cleanPhone.startsWith('254')) {
      cleanPhone = '254' + cleanPhone;
    }
    
    return cleanPhone;
  }

  async initiateSTKPush(paymentData: MpesaPaymentRequest): Promise<MpesaPaymentResponse> {
    try {
      const accessToken = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();
      const formattedPhone = this.formatPhoneNumber(paymentData.phoneNumber);

      const requestPayload = {
        BusinessShortCode: MPESA_CONFIG.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(paymentData.amount / 100), // Convert from cents to shillings
        PartyA: formattedPhone,
        PartyB: MPESA_CONFIG.businessShortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: MPESA_CONFIG.callbackUrl,
        AccountReference: MPESA_CONFIG.accountReference,
        TransactionDesc: paymentData.description || MPESA_CONFIG.transactionDesc,
      };

      const response = await axios.post(
        `${MPESA_CONFIG.baseURL}/mpesa/stkpush/v1/processrequest`,
        requestPayload,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = response.data;

      if (result.ResponseCode === '0') {
        return {
          success: true,
          merchantRequestID: result.MerchantRequestID,
          checkoutRequestID: result.CheckoutRequestID,
          responseCode: result.ResponseCode,
          responseDescription: result.ResponseDescription,
          customerMessage: result.CustomerMessage,
        };
      } else {
        return {
          success: false,
          responseCode: result.ResponseCode,
          responseDescription: result.ResponseDescription,
          error: result.errorMessage || 'M-Pesa transaction failed',
        };
      }
    } catch (error: any) {
      console.error('M-Pesa STK Push failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to initiate M-Pesa payment',
      };
    }
  }

  async queryTransactionStatus(checkoutRequestID: string): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
      const password = this.generatePassword();

      const requestPayload = {
        BusinessShortCode: MPESA_CONFIG.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestID,
      };

      const response = await axios.post(
        `${MPESA_CONFIG.baseURL}/mpesa/stkpushquery/v1/query`,
        requestPayload,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        result: response.data,
      };
    } catch (error: any) {
      console.error('M-Pesa transaction status query failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to query transaction status',
      };
    }
  }

  async reverseTransaction(transactionID: string, amount: number): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();

      const requestPayload = {
        Initiator: 'testapi',
        SecurityCredential: process.env.MPESA_SECURITY_CREDENTIAL,
        CommandID: 'TransactionReversal',
        TransactionID: transactionID,
        Amount: Math.round(amount / 100),
        ReceiverParty: MPESA_CONFIG.businessShortCode,
        RecieverIdentifierType: '11',
        ResultURL: `${MPESA_CONFIG.callbackUrl}/reversal`,
        QueueTimeOutURL: `${MPESA_CONFIG.callbackUrl}/timeout`,
        Remarks: 'Transaction reversal',
        Occasion: 'Refund request',
      };

      const response = await axios.post(
        `${MPESA_CONFIG.baseURL}/mpesa/reversal/v1/request`,
        requestPayload,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        result: response.data,
      };
    } catch (error: any) {
      console.error('M-Pesa transaction reversal failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to reverse transaction',
      };
    }
  }

  // Handle M-Pesa callback
  async handleCallback(callbackData: any): Promise<any> {
    try {
      const { Body } = callbackData;
      const { stkCallback } = Body;

      if (stkCallback.ResultCode === 0) {
        // Payment successful
        const callbackMetadata = stkCallback.CallbackMetadata;
        const items = callbackMetadata?.Item || [];

        const paymentInfo = {
          merchantRequestID: stkCallback.MerchantRequestID,
          checkoutRequestID: stkCallback.CheckoutRequestID,
          resultCode: stkCallback.ResultCode,
          resultDesc: stkCallback.ResultDesc,
          amount: items.find((item: any) => item.Name === 'Amount')?.Value || 0,
          mpesaReceiptNumber: items.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value || '',
          transactionDate: items.find((item: any) => item.Name === 'TransactionDate')?.Value || '',
          phoneNumber: items.find((item: any) => item.Name === 'PhoneNumber')?.Value || '',
        };

        return {
          success: true,
          status: 'completed',
          paymentInfo,
        };
      } else {
        // Payment failed
        return {
          success: false,
          status: 'failed',
          resultCode: stkCallback.ResultCode,
          resultDesc: stkCallback.ResultDesc,
        };
      }
    } catch (error: any) {
      console.error('M-Pesa callback handling failed:', error);
      return {
        success: false,
        status: 'error',
        error: 'Failed to process M-Pesa callback',
      };
    }
  }
}

export const mpesaPaymentService = new MpesaPaymentService();