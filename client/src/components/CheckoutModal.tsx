import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/hooks/useCart";
import { useCurrency } from "@/hooks/useCurrency";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, Phone, Shield, Clock, CheckCircle } from "lucide-react";

interface CheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface OrderDetails {
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'visa' | 'mpesa';
}

interface PaymentStatus {
  status: 'idle' | 'processing' | 'success' | 'error';
  message?: string;
  transactionId?: string;
}

export default function CheckoutModal({ open, onOpenChange }: CheckoutModalProps) {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { convertPrice, selectedCurrency } = useCurrency();
  const { toast } = useToast();
  
  const [orderDetails, setOrderDetails] = useState<OrderDetails>({
    customerEmail: '',
    customerPhone: '',
    paymentMethod: 'visa',
  });
  
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>({ status: 'idle' });
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPrice = getTotalPrice();
  const convertedPrice = convertPrice(totalPrice);

  const resetForm = () => {
    setOrderDetails({
      customerEmail: '',
      customerPhone: '',
      paymentMethod: 'visa',
    });
    setPaymentStatus({ status: 'idle' });
    setIsProcessing(false);
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  const validateForm = (): boolean => {
    if (!orderDetails.customerEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(orderDetails.customerEmail)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return false;
    }

    if (orderDetails.paymentMethod === 'mpesa' && !orderDetails.customerPhone.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Phone number is required for M-Pesa payments",
        variant: "destructive",
      });
      return false;
    }

    if (orderDetails.paymentMethod === 'mpesa') {
      const phoneRegex = /^(\+?254|0)?[17]\d{8}$/;
      if (!phoneRegex.test(orderDetails.customerPhone.replace(/\s/g, ''))) {
        toast({
          title: "Invalid Phone Number",
          description: "Please enter a valid Kenyan phone number (e.g., +254712345678)",
          variant: "destructive",
        });
        return false;
      }
    }

    return true;
  };

  const createOrder = async (): Promise<string> => {
    try {
      const response = await apiRequest('POST', '/api/orders', {
        totalAmount: totalPrice,
        customerEmail: orderDetails.customerEmail,
        customerPhone: orderDetails.customerPhone,
        paymentMethod: orderDetails.paymentMethod,
        items: JSON.stringify(cartItems.map((item: any) => ({
          id: item.product?.id,
          name: item.product?.name,
          price: item.product?.price,
          quantity: item.quantity,
        }))),
      });

      const data = await response.json();
      return data.id;
    } catch (error: any) {
      throw new Error('Failed to create order');
    }
  };

  const processVisaPayment = async (orderId: string) => {
    try {
      setPaymentStatus({ status: 'processing', message: 'Creating Visa payment session...' });
      
      const sessionResponse = await apiRequest('POST', '/api/visa/create-session', {
        amount: totalPrice,
        currency: selectedCurrency.code,
        orderId: orderId,
        customerEmail: orderDetails.customerEmail,
        description: 'Gem Passion - Gemstone Purchase',
      });

      const sessionData = await sessionResponse.json();

      if (sessionData.success) {
        setPaymentStatus({ 
          status: 'processing', 
          message: 'Redirecting to Visa Checkout...' 
        });
        
        // In a real implementation, you would redirect to Visa Checkout
        // For now, we'll simulate a successful payment
        setTimeout(async () => {
          try {
            const paymentResponse = await apiRequest('POST', '/api/visa/process-payment', {
              sessionId: sessionData.sessionId,
              paymentToken: 'simulated_token_123',
              orderId: orderId,
            });

            const paymentData = await paymentResponse.json();

            if (paymentData.success) {
              setPaymentStatus({
                status: 'success',
                message: 'Payment successful!',
                transactionId: paymentData.transactionId,
              });
              
              clearCart();
              
              toast({
                title: "Payment Successful",
                description: "Your order has been processed successfully",
              });
            } else {
              throw new Error(paymentData.error);
            }
          } catch (error: any) {
            setPaymentStatus({
              status: 'error',
              message: error.message || 'Payment failed',
            });
          }
        }, 2000);
      } else {
        throw new Error(sessionData.error);
      }
    } catch (error: any) {
      setPaymentStatus({
        status: 'error',
        message: error.message || 'Failed to process Visa payment',
      });
    }
  };

  const processMpesaPayment = async (orderId: string) => {
    try {
      setPaymentStatus({ 
        status: 'processing', 
        message: 'Initiating M-Pesa STK push...' 
      });
      
      const response = await apiRequest('POST', '/api/mpesa/initiate', {
        amount: totalPrice,
        phoneNumber: orderDetails.customerPhone,
        orderId: orderId,
        description: 'Gem Passion - Gemstone Purchase',
      });

      const data = await response.json();

      if (data.success) {
        setPaymentStatus({
          status: 'processing',
          message: 'Check your phone for M-Pesa prompt and enter your PIN...',
        });

        // Poll for payment status
        const checkoutRequestId = data.checkoutRequestID;
        let attempts = 0;
        const maxAttempts = 30; // 5 minutes with 10-second intervals

        const pollPaymentStatus = setInterval(async () => {
          attempts++;

          try {
            const statusResponse = await apiRequest('POST', `/api/mpesa/query/${checkoutRequestId}`, {});
            const statusData = await statusResponse.json();

            if (statusData.success) {
              const transaction = statusData.transaction;
              
              if (transaction.ResultCode === '0') {
                clearInterval(pollPaymentStatus);
                setPaymentStatus({
                  status: 'success',
                  message: 'M-Pesa payment successful!',
                  transactionId: transaction.MpesaReceiptNumber,
                });
                
                clearCart();
                
                toast({
                  title: "Payment Successful",
                  description: "Your M-Pesa payment has been processed",
                });
              } else if (transaction.ResultCode !== '1037') { // 1037 means still processing
                clearInterval(pollPaymentStatus);
                setPaymentStatus({
                  status: 'error',
                  message: transaction.ResultDesc || 'M-Pesa payment failed',
                });
              }
            }
          } catch (error) {
            console.error('Error polling M-Pesa status:', error);
          }

          if (attempts >= maxAttempts) {
            clearInterval(pollPaymentStatus);
            setPaymentStatus({
              status: 'error',
              message: 'Payment timeout. Please try again or contact support.',
            });
          }
        }, 10000); // Check every 10 seconds

      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      setPaymentStatus({
        status: 'error',
        message: error.message || 'Failed to initiate M-Pesa payment',
      });
    }
  };

  const handleCheckout = async () => {
    if (!validateForm()) return;

    if (cartItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Add items to your cart before checking out",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setPaymentStatus({ status: 'processing', message: 'Creating order...' });

    try {
      const orderId = await createOrder();

      if (orderDetails.paymentMethod === 'visa') {
        await processVisaPayment(orderId);
      } else if (orderDetails.paymentMethod === 'mpesa') {
        await processMpesaPayment(orderId);
      }
    } catch (error: any) {
      setPaymentStatus({
        status: 'error',
        message: error.message || 'Failed to process payment',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getPaymentStatusColor = () => {
    switch (paymentStatus.status) {
      case 'processing': return 'text-blue-600';
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getPaymentStatusIcon = () => {
    switch (paymentStatus.status) {
      case 'processing': return <Clock className="w-4 h-4 animate-spin" />;
      case 'success': return <CheckCircle className="w-4 h-4" />;
      case 'error': return <Shield className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-bold text-brown">
            Secure Checkout
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-brown">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cartItems.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{item.product?.name}</span>
                    <span className="text-sm text-brown opacity-70 ml-2">
                      x{item.quantity}
                    </span>
                  </div>
                  <span className="font-medium">
                    {selectedCurrency.symbol}{convertPrice((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="border-t pt-3">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total</span>
                  <span className="text-gold">
                    {selectedCurrency.symbol}{convertedPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-brown">Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={orderDetails.customerEmail}
                  onChange={(e) => setOrderDetails({
                    ...orderDetails,
                    customerEmail: e.target.value
                  })}
                  placeholder="your@email.com"
                  disabled={isProcessing}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg text-brown">Payment Method</CardTitle>
              <CardDescription>Choose your preferred payment option</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={orderDetails.paymentMethod}
                onValueChange={(value: 'visa' | 'mpesa') => 
                  setOrderDetails({ ...orderDetails, paymentMethod: value })
                }
                disabled={isProcessing}
              >
                {/* Visa Option */}
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-cream/50 transition-colors">
                  <RadioGroupItem value="visa" id="visa" />
                  <div className="flex-1">
                    <Label htmlFor="visa" className="flex items-center cursor-pointer">
                      <CreditCard className="w-5 h-5 mr-2 text-blue-600" />
                      <span className="font-medium">Visa Card</span>
                      <Badge variant="secondary" className="ml-2">International</Badge>
                    </Label>
                    <p className="text-sm text-brown opacity-70 mt-1">
                      Pay securely with your Visa debit or credit card
                    </p>
                  </div>
                </div>

                {/* M-Pesa Option */}
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-cream/50 transition-colors">
                  <RadioGroupItem value="mpesa" id="mpesa" />
                  <div className="flex-1">
                    <Label htmlFor="mpesa" className="flex items-center cursor-pointer">
                      <Phone className="w-5 h-5 mr-2 text-green-600" />
                      <span className="font-medium">M-Pesa</span>
                      <Badge variant="secondary" className="ml-2">Kenya</Badge>
                    </Label>
                    <p className="text-sm text-brown opacity-70 mt-1">
                      Pay using your M-Pesa mobile money account
                    </p>
                  </div>
                </div>
              </RadioGroup>

              {/* Phone Number for M-Pesa */}
              {orderDetails.paymentMethod === 'mpesa' && (
                <div className="mt-4">
                  <Label htmlFor="phone">M-Pesa Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={orderDetails.customerPhone}
                    onChange={(e) => setOrderDetails({
                      ...orderDetails,
                      customerPhone: e.target.value
                    })}
                    placeholder="+254712345678"
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-brown opacity-60 mt-1">
                    Enter your registered M-Pesa number (e.g., +254712345678)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Status */}
          {paymentStatus.status !== 'idle' && (
            <Card>
              <CardContent className="pt-6">
                <div className={`flex items-center space-x-2 ${getPaymentStatusColor()}`}>
                  {getPaymentStatusIcon()}
                  <span className="font-medium">{paymentStatus.message}</span>
                </div>
                {paymentStatus.transactionId && (
                  <p className="text-sm text-brown opacity-70 mt-2">
                    Transaction ID: {paymentStatus.transactionId}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button
              onClick={handleCheckout}
              disabled={isProcessing || paymentStatus.status === 'success'}
              className="flex-1 bg-gold text-brown hover:bg-bronze hover:text-cream font-semibold py-3"
            >
              {isProcessing ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : paymentStatus.status === 'success' ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Payment Complete
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Pay {selectedCurrency.symbol}{convertedPrice.toFixed(2)}
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isProcessing}
              className="px-6"
            >
              {paymentStatus.status === 'success' ? 'Close' : 'Cancel'}
            </Button>
          </div>

          {/* Security Notice */}
          <div className="text-xs text-brown opacity-60 text-center p-4 bg-cream rounded-lg">
            <Shield className="w-4 h-4 inline mr-1" />
            Your payment information is encrypted and secure. We never store your card details.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}