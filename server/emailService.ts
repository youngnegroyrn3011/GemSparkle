import { MailService } from '@sendgrid/mail';
import { randomBytes } from 'crypto';
import { addHours } from 'date-fns';

if (!process.env.SENDGRID_API_KEY) {
  console.warn('SENDGRID_API_KEY not configured - email functionality will be disabled');
}

const mailService = new MailService();
if (process.env.SENDGRID_API_KEY) {
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

interface PaymentLinkEmailParams {
  recipientEmail: string;
  orderTotal: number;
  currency: string;
  paymentToken: string;
  orderItems: Array<{
    name: string;
    price: number;
    quantity: number;
  }>;
}

export class EmailService {
  
  /**
   * Generate a secure payment link token
   */
  static generatePaymentToken(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Calculate payment link expiry (24 hours from now)
   */
  static getPaymentLinkExpiry(): Date {
    return addHours(new Date(), 24);
  }

  /**
   * Send payment link email to customer
   */
  static async sendPaymentLink(params: PaymentLinkEmailParams): Promise<boolean> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('Email sending disabled - SENDGRID_API_KEY not configured');
      return false;
    }

    try {
      const { recipientEmail, orderTotal, currency, paymentToken, orderItems } = params;
      
      // Generate payment URL
      const baseUrl = process.env.REPL_URL || 'https://your-app.replit.app';
      const paymentUrl = `${baseUrl}/payment/${paymentToken}`;
      
      // Format currency amount
      const formattedAmount = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
      }).format(orderTotal / 100);

      // Generate order summary HTML
      const orderSummaryHtml = orderItems.map(item => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">
            ${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(item.price / 100)}
          </td>
        </tr>
      `).join('');

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Complete Your Gem Passion Order</title>
        </head>
        <body style="font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #8B4513 0%, #D4AF37 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 28px; font-weight: 700;">Gem Passion</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Premium Gemstones & Jewelry</p>
            </div>
            
            <!-- Content -->
            <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              
              <h2 style="color: #8B4513; margin-top: 0;">Complete Your Order</h2>
              
              <p style="font-size: 16px; margin-bottom: 20px;">
                Thank you for choosing Gem Passion! We've prepared your order and it's ready for payment.
              </p>
              
              <!-- Order Summary -->
              <div style="background: #f8f8f8; padding: 20px; border-radius: 6px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #8B4513;">Order Summary</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <thead>
                    <tr style="background: #8B4513; color: white;">
                      <th style="padding: 10px; text-align: left;">Item</th>
                      <th style="padding: 10px; text-align: center;">Qty</th>
                      <th style="padding: 10px; text-align: right;">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${orderSummaryHtml}
                  </tbody>
                  <tfoot>
                    <tr style="background: #D4AF37; color: white; font-weight: bold;">
                      <td colspan="2" style="padding: 12px; text-align: right;">Total:</td>
                      <td style="padding: 12px; text-align: right;">${formattedAmount}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              
              <!-- Payment Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${paymentUrl}" 
                   style="display: inline-block; background: linear-gradient(135deg, #8B4513 0%, #D4AF37 100%); 
                          color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; 
                          font-weight: bold; font-size: 18px; box-shadow: 0 4px 15px rgba(139, 69, 19, 0.3);">
                  Complete Payment Now
                </a>
              </div>
              
              <!-- Security Notice -->
              <div style="background: #e8f4fd; padding: 15px; border-radius: 6px; border-left: 4px solid #2196F3;">
                <p style="margin: 0; font-size: 14px; color: #1976D2;">
                  🔒 <strong>Secure Payment:</strong> This link is valid for 24 hours and can only be used once.
                  Your payment is processed securely through Stripe.
                </p>
              </div>
              
              <!-- Contact Info -->
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                <p style="margin: 0; font-size: 14px; color: #666;">
                  Questions? Contact our support team via WhatsApp or email.
                </p>
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #666;">
                  Link expires on: ${this.getPaymentLinkExpiry().toLocaleDateString()}
                </p>
              </div>
              
            </div>
            
            <!-- Footer -->
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
              <p style="margin: 0;">© 2025 Gem Passion. All rights reserved.</p>
              <p style="margin: 5px 0 0 0;">Premium gemstones delivered worldwide</p>
            </div>
            
          </div>
        </body>
        </html>
      `;

      const emailText = `
        Gem Passion - Complete Your Order
        
        Thank you for choosing Gem Passion! Your order is ready for payment.
        
        Order Total: ${formattedAmount}
        
        Complete your payment using this secure link:
        ${paymentUrl}
        
        This link is valid for 24 hours and is secure.
        
        Questions? Contact our support team.
        
        © 2025 Gem Passion. All rights reserved.
      `;

      await mailService.send({
        to: recipientEmail,
        from: 'orders@gempassion.com',
        subject: `Complete Your Gem Passion Order - ${formattedAmount}`,
        text: emailText,
        html: emailHtml,
      });

      return true;
    } catch (error) {
      console.error('Failed to send payment link email:', error);
      return false;
    }
  }

  /**
   * Send order confirmation email
   */
  static async sendOrderConfirmation(
    recipientEmail: string,
    orderId: string,
    orderTotal: number,
    currency: string,
    paymentMethod: string
  ): Promise<boolean> {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('Email sending disabled - SENDGRID_API_KEY not configured');
      return false;
    }

    try {
      const formattedAmount = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
      }).format(orderTotal / 100);

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Order Confirmation - Gem Passion</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #8B4513 0%, #D4AF37 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0;">Order Confirmed!</h1>
            </div>
            <div style="background: white; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 8px 8px;">
              <h2 style="color: #8B4513;">Thank you for your purchase!</h2>
              <p>Your order has been confirmed and is being processed.</p>
              <div style="background: #f8f8f8; padding: 15px; border-radius: 6px; margin: 20px 0;">
                <p><strong>Order ID:</strong> ${orderId}</p>
                <p><strong>Total Paid:</strong> ${formattedAmount}</p>
                <p><strong>Payment Method:</strong> ${paymentMethod}</p>
              </div>
              <p>We'll send you shipping information once your order ships.</p>
              <p style="color: #666; font-size: 14px;">Questions? Contact our support team via WhatsApp.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      await mailService.send({
        to: recipientEmail,
        from: 'orders@gempassion.com',
        subject: `Order Confirmation #${orderId} - Gem Passion`,
        html: emailHtml,
      });

      return true;
    } catch (error) {
      console.error('Failed to send order confirmation email:', error);
      return false;
    }
  }
}