import axios from 'axios';
import crypto from 'crypto-js';

// Visa Checkout API Configuration
const VISA_CHECKOUT_CONFIG = {
  baseURL: process.env.NODE_ENV === 'production' 
    ? 'https://secure.checkout.visa.com/checkout'
    : 'https://sandbox.secure.checkout.visa.com/checkout',
  apiKey: process.env.VISA_API_KEY,
  userId: process.env.VISA_USER_ID,
  password: process.env.VISA_PASSWORD,
  sharedSecret: process.env.VISA_SHARED_SECRET,
};

interface VisaPaymentRequest {
  amount: number; // Amount in cents
  currency: string;
  orderId: string;
  customerEmail: string;
  description?: string;
}

interface VisaPaymentResponse {
  success: boolean;
  transactionId?: string;
  status: string;
  message: string;
  authorizationCode?: string;
  error?: string;
}

export class VisaPaymentService {
  private generateApiKey(): string {
    if (!VISA_CHECKOUT_CONFIG.userId || !VISA_CHECKOUT_CONFIG.password) {
      throw new Error('Visa credentials not configured');
    }
    
    const credentials = `${VISA_CHECKOUT_CONFIG.userId}:${VISA_CHECKOUT_CONFIG.password}`;
    return Buffer.from(credentials).toString('base64');
  }

  private generateSignature(payload: string, timestamp: string): string {
    if (!VISA_CHECKOUT_CONFIG.sharedSecret) {
      throw new Error('Visa shared secret not configured');
    }
    
    const stringToSign = `POST\n${timestamp}\n${payload}`;
    return crypto.HmacSHA256(stringToSign, VISA_CHECKOUT_CONFIG.sharedSecret).toString(crypto.enc.Base64);
  }

  async createPaymentSession(paymentData: VisaPaymentRequest): Promise<any> {
    try {
      const timestamp = new Date().toISOString();
      const payload = JSON.stringify({
        amount: (paymentData.amount / 100).toFixed(2),
        currency: paymentData.currency.toUpperCase(),
        orderId: paymentData.orderId,
        customerEmail: paymentData.customerEmail,
        description: paymentData.description || 'Gem Passion Purchase',
        returnUrl: `${process.env.BASE_URL || 'http://localhost:5000'}/visa/return`,
        cancelUrl: `${process.env.BASE_URL || 'http://localhost:5000'}/visa/cancel`,
      });

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${VISA_CHECKOUT_CONFIG.baseURL}/v1/sessions`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${this.generateApiKey()}`,
          'X-Visa-Timestamp': timestamp,
          'X-Visa-Signature': signature,
        },
      });

      return {
        success: true,
        sessionId: response.data.sessionId,
        checkoutUrl: response.data.checkoutUrl,
      };
    } catch (error: any) {
      console.error('Visa payment session creation failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create Visa payment session',
      };
    }
  }

  async processPayment(sessionId: string, paymentToken: string): Promise<VisaPaymentResponse> {
    try {
      const timestamp = new Date().toISOString();
      const payload = JSON.stringify({
        sessionId,
        paymentToken,
      });

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${VISA_CHECKOUT_CONFIG.baseURL}/v1/payments`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${this.generateApiKey()}`,
          'X-Visa-Timestamp': timestamp,
          'X-Visa-Signature': signature,
        },
      });

      const result = response.data;
      
      return {
        success: result.status === 'APPROVED',
        transactionId: result.transactionId,
        status: result.status,
        message: result.message || 'Payment processed',
        authorizationCode: result.authorizationCode,
      };
    } catch (error: any) {
      console.error('Visa payment processing failed:', error.response?.data || error.message);
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.message || 'Payment processing failed',
        error: error.message,
      };
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<VisaPaymentResponse> {
    try {
      const timestamp = new Date().toISOString();
      const payload = JSON.stringify({
        transactionId,
        ...(amount && { amount: (amount / 100).toFixed(2) }),
      });

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${VISA_CHECKOUT_CONFIG.baseURL}/v1/refunds`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${this.generateApiKey()}`,
          'X-Visa-Timestamp': timestamp,
          'X-Visa-Signature': signature,
        },
      });

      const result = response.data;
      
      return {
        success: result.status === 'APPROVED',
        transactionId: result.refundId,
        status: result.status,
        message: result.message || 'Refund processed',
      };
    } catch (error: any) {
      console.error('Visa refund failed:', error.response?.data || error.message);
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.message || 'Refund processing failed',
        error: error.message,
      };
    }
  }

  async getTransactionStatus(transactionId: string): Promise<any> {
    try {
      const response = await axios.get(`${VISA_CHECKOUT_CONFIG.baseURL}/v1/transactions/${transactionId}`, {
        headers: {
          'Authorization': `Basic ${this.generateApiKey()}`,
        },
      });

      return {
        success: true,
        transaction: response.data,
      };
    } catch (error: any) {
      console.error('Visa transaction status check failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to get transaction status',
      };
    }
  }
}

export const visaPaymentService = new VisaPaymentService();