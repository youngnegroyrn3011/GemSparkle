import Stripe from 'stripe';

// Stripe Configuration for Visa/Credit Card payments
// Temporary fix: swap keys if they're incorrectly set
let stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (stripeSecretKey?.startsWith('pk_')) {
  // Keys are swapped, use the VITE_STRIPE_PUBLIC_KEY which contains the secret
  stripeSecretKey = process.env.VITE_STRIPE_PUBLIC_KEY;
  console.log('Warning: Stripe keys were swapped, using correct secret key');
}

if (!stripeSecretKey) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2025-07-30.basil",
});

interface VisaPaymentRequest {
  amount: number; // Amount in cents
  currency: string;
  orderId: string;
  customerEmail: string;
  description?: string;
}

interface VisaPaymentResponse {
  success: boolean;
  clientSecret?: string;
  paymentIntentId?: string;
  paymentUrl?: string;
  status: string;
  message: string;
  error?: string;
}

export class VisaPaymentService {
  async createPaymentSession(paymentData: VisaPaymentRequest): Promise<VisaPaymentResponse> {
    try {
      // Create Stripe Payment Intent for Visa/Credit Card payments
      const paymentIntent = await stripe.paymentIntents.create({
        amount: paymentData.amount, // Amount in cents
        currency: paymentData.currency.toLowerCase(),
        metadata: {
          orderId: paymentData.orderId,
          customerEmail: paymentData.customerEmail,
        },
        description: paymentData.description || 'Gem Passion - Gemstone Purchase',
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        success: true,
        clientSecret: paymentIntent.client_secret || undefined,
        paymentIntentId: paymentIntent.id,
        status: 'pending',
        message: 'Payment session created successfully',
      };
    } catch (error: any) {
      console.error('Visa payment session creation failed:', error.message);
      return {
        success: false,
        status: 'failed',
        message: 'Failed to create payment session',
        error: error.message,
      };
    }
  }

  async confirmPayment(paymentIntentId: string): Promise<VisaPaymentResponse> {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      return {
        success: paymentIntent.status === 'succeeded',
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        message: paymentIntent.status === 'succeeded' ? 'Payment confirmed successfully' : 'Payment confirmation pending',
      };
    } catch (error: any) {
      console.error('Visa payment confirmation failed:', error.message);
      return {
        success: false,
        status: 'failed',
        message: 'Failed to confirm payment',
        error: error.message,
      };
    }
  }

  async refundPayment(paymentIntentId: string, amount?: number): Promise<VisaPaymentResponse> {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        ...(amount && { amount }),
      });
      
      return {
        success: refund.status === 'succeeded',
        paymentIntentId: (refund.payment_intent as string) || '',
        status: refund.status || 'unknown',
        message: 'Refund processed successfully',
      };
    } catch (error: any) {
      console.error('Visa refund failed:', error.message);
      return {
        success: false,
        status: 'failed',
        message: 'Failed to process refund',
        error: error.message,
      };
    }
  }

  async getPaymentStatus(paymentIntentId: string): Promise<VisaPaymentResponse> {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      return {
        success: true,
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        message: `Payment status: ${paymentIntent.status}`,
      };
    } catch (error: any) {
      console.error('Failed to get payment status:', error.message);
      return {
        success: false,
        status: 'failed',
        message: 'Failed to retrieve payment status',
        error: error.message,
      };
    }
  }
}

export const visaPaymentService = new VisaPaymentService();