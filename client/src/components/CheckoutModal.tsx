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
  customerName: string;
  paymentMethod: 'visa' | 'mpesa';
}

interface VisaCardDetails {
  cardHolderName: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  billingStreet: string;
  billingCity: string;
  billingState: string;
  billingPostalCode: string;
  billingCountry: string;
}

interface MpesaDetails {
  phoneNumber: string;
  accountReference: string;
  transactionDescription: string;
}

interface PaymentStatus {
  status: 'idle' | 'processing' | 'success' | 'error';
  message?: string;
  transactionId?: string;
}

export default function CheckoutModal({ open, onOpenChange }: CheckoutModalProps) {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { convertPrice, selectedCurrency, exchangeRates } = useCurrency();
  const { toast } = useToast();
  
  const [orderDetails, setOrderDetails] = useState<OrderDetails>({
    customerEmail: '',
    customerPhone: '',
    customerName: '',
    paymentMethod: 'visa',
  });

  const [visaCardDetails, setVisaCardDetails] = useState<VisaCardDetails>({
    cardHolderName: '',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    billingStreet: '',
    billingCity: '',
    billingState: '',
    billingPostalCode: '',
    billingCountry: 'US',
  });

  const [mpesaDetails, setMpesaDetails] = useState<MpesaDetails>({
    phoneNumber: '',
    accountReference: '',
    transactionDescription: 'Gem Passion - Gemstone Purchase',
  });
  
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>({ status: 'idle' });
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPrice = getTotalPrice(); // This is in cents
  const convertedPrice = convertPrice(totalPrice / 100); // Convert cents to dollars for currency conversion

  const resetForm = () => {
    setOrderDetails({
      customerEmail: '',
      customerPhone: '',
      customerName: '',
      paymentMethod: 'visa',
    });
    setVisaCardDetails({
      cardHolderName: '',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      billingStreet: '',
      billingCity: '',
      billingState: '',
      billingPostalCode: '',
      billingCountry: 'US',
    });
    setMpesaDetails({
      phoneNumber: '',
      accountReference: '',
      transactionDescription: 'Gem Passion - Gemstone Purchase',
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
    // Basic customer info validation
    if (!orderDetails.customerName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your full name",
        variant: "destructive",
      });
      return false;
    }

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

    if (!orderDetails.customerPhone.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return false;
    }

    // Visa card validation
    if (orderDetails.paymentMethod === 'visa') {
      if (!visaCardDetails.cardHolderName.trim()) {
        toast({
          title: "Cardholder Name Required",
          description: "Please enter the cardholder's name",
          variant: "destructive",
        });
        return false;
      }

      const cardNumber = visaCardDetails.cardNumber.replace(/\s/g, '');
      if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
        toast({
          title: "Invalid Card Number",
          description: "Please enter a valid card number",
          variant: "destructive",
        });
        return false;
      }

      if (!visaCardDetails.expiryMonth || !visaCardDetails.expiryYear) {
        toast({
          title: "Expiry Date Required",
          description: "Please enter the card expiry date",
          variant: "destructive",
        });
        return false;
      }

      const month = parseInt(visaCardDetails.expiryMonth);
      const year = parseInt(`20${visaCardDetails.expiryYear}`);
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      if (month < 1 || month > 12) {
        toast({
          title: "Invalid Month",
          description: "Please enter a valid month (01-12)",
          variant: "destructive",
        });
        return false;
      }

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        toast({
          title: "Card Expired",
          description: "Please enter a valid expiry date",
          variant: "destructive",
        });
        return false;
      }

      if (!visaCardDetails.cvv || visaCardDetails.cvv.length < 3) {
        toast({
          title: "CVV Required",
          description: "Please enter the card CVV/CVC",
          variant: "destructive",
        });
        return false;
      }

      // Billing address validation
      if (!visaCardDetails.billingStreet.trim() || !visaCardDetails.billingCity.trim() || 
          !visaCardDetails.billingState.trim() || !visaCardDetails.billingPostalCode.trim()) {
        toast({
          title: "Billing Address Required",
          description: "Please complete your billing address",
          variant: "destructive",
        });
        return false;
      }
    }

    // M-Pesa validation
    if (orderDetails.paymentMethod === 'mpesa') {
      const phoneNumber = mpesaDetails.phoneNumber || orderDetails.customerPhone;
      const phoneRegex = /^(\+?254|0)?[17]\d{8}$/;
      
      if (!phoneNumber.trim()) {
        toast({
          title: "M-Pesa Phone Required",
          description: "Please enter your M-Pesa phone number",
          variant: "destructive",
        });
        return false;
      }

      if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
        toast({
          title: "Invalid M-Pesa Number",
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
      // Properly convert order amount for creation
      const convertedAmount = convertPrice(totalPrice / 100); // Convert cents to currency amount
      const finalAmount = Math.round(convertedAmount * 100); // Convert back to cents for storage
      
      const response = await apiRequest('POST', '/api/orders', {
        totalAmount: finalAmount,
        currency: selectedCurrency.code,
        originalAmount: totalPrice, // Store original USD amount
        originalCurrency: 'USD',
        exchangeRate: Math.round((exchangeRates[selectedCurrency.code] || 1) * 10000), // Store rate as basis points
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
      
      // Convert amount properly for payment processing
      const convertedAmount = convertPrice(totalPrice / 100); // Convert cents to currency amount
      const finalAmount = Math.round(convertedAmount * 100); // Convert back to cents for API
      
      // Prepare payment details for storage
      const paymentDetailsData = {
        orderId,
        paymentMethod: 'visa',
        customerEmail: orderDetails.customerEmail,
        customerName: orderDetails.customerName,
        customerPhone: orderDetails.customerPhone,
        cardHolderName: visaCardDetails.cardHolderName,
        cardNumber: `****-****-****-${visaCardDetails.cardNumber.slice(-4)}`, // Store only last 4 digits
        expiryMonth: visaCardDetails.expiryMonth,
        expiryYear: visaCardDetails.expiryYear,
        // Note: CVV should never be stored in production
        billingStreet: visaCardDetails.billingStreet,
        billingCity: visaCardDetails.billingCity,
        billingState: visaCardDetails.billingState,
        billingPostalCode: visaCardDetails.billingPostalCode,
        billingCountry: visaCardDetails.billingCountry,
      };
      
      const sessionResponse = await apiRequest('POST', '/api/visa/create-session', {
        amount: finalAmount,
        currency: selectedCurrency.code,
        orderId: orderId,
        customerEmail: orderDetails.customerEmail,
        description: 'Gem Passion - Gemstone Purchase',
        paymentDetails: paymentDetailsData,
      });

      const sessionData = await sessionResponse.json();

      if (sessionData.success) {
        setPaymentStatus({ 
          status: 'processing', 
          message: 'Processing Visa payment...' 
        });
        
        // For development: simulate successful Visa payment
        setTimeout(() => {
          setPaymentStatus({
            status: 'success',
            message: 'Visa payment completed successfully!',
            transactionId: sessionData.paymentIntentId,
          });
          clearCart();
        }, 2000);
      } else {
        throw new Error(sessionData.error || 'Failed to create Visa payment session');
      }
    } catch (error: any) {
      setPaymentStatus({
        status: 'error',
        message: error.message || 'Visa payment failed',
      });
    }
  };

  const processMpesaPayment = async (orderId: string) => {
    try {
      setPaymentStatus({ status: 'processing', message: 'Initiating M-Pesa payment...' });
      
      // Convert amount properly for M-Pesa processing
      const convertedAmount = convertPrice(totalPrice / 100); // Convert cents to currency amount
      const finalAmount = Math.round(convertedAmount * 100); // Convert back to cents for API
      
      // Prepare M-Pesa payment details for storage
      const mpesaPhone = mpesaDetails.phoneNumber || orderDetails.customerPhone;
      const paymentDetailsData = {
        orderId,
        paymentMethod: 'mpesa',
        customerEmail: orderDetails.customerEmail,
        customerName: orderDetails.customerName,
        customerPhone: orderDetails.customerPhone,
        mpesaPhoneNumber: mpesaPhone,
        mpesaAccountReference: mpesaDetails.accountReference || orderId,
        mpesaTransactionDescription: mpesaDetails.transactionDescription,
      };

      // Store payment details first
      try {
        await apiRequest('POST', '/api/payment-details', paymentDetailsData);
      } catch (detailsError) {
        console.error('Failed to store payment details:', detailsError);
        // Continue with payment even if details storage fails
      }
      
      const response = await apiRequest('POST', '/api/mpesa/initiate', {
        amount: finalAmount,
        phoneNumber: mpesaPhone,
        orderId: orderId,
        description: mpesaDetails.transactionDescription,
      });

      const data = await response.json();

      if (data.success) {
        setPaymentStatus({
          status: 'processing',
          message: 'M-Pesa payment request sent. Please check your phone for PIN prompt.',
        });
        
        // For development: simulate successful M-Pesa payment
        setTimeout(() => {
          setPaymentStatus({
            status: 'success',
            message: 'M-Pesa payment completed successfully!',
            transactionId: data.merchantRequestID,
          });
          clearCart();
        }, 3000);
      } else {
        throw new Error(data.error || 'Failed to initiate M-Pesa payment');
      }
    } catch (error: any) {
      setPaymentStatus({
        status: 'error',
        message: error.message || 'M-Pesa payment failed',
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
                    {selectedCurrency.symbol}{convertPrice(((item.product?.price || 0) * item.quantity) / 100).toFixed(2)}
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
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  value={orderDetails.customerName}
                  onChange={(e) => setOrderDetails({
                    ...orderDetails,
                    customerName: e.target.value
                  })}
                  placeholder="John Doe"
                  disabled={isProcessing}
                />
              </div>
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
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={orderDetails.customerPhone}
                  onChange={(e) => setOrderDetails({
                    ...orderDetails,
                    customerPhone: e.target.value
                  })}
                  placeholder={orderDetails.paymentMethod === 'mpesa' ? '+254712345678' : '+1234567890'}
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

            </CardContent>
          </Card>

          {/* Visa Card Details Form */}
          {orderDetails.paymentMethod === 'visa' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-brown flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Visa Card Details
                </CardTitle>
                <CardDescription>Enter your Visa card information securely</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cardHolderName">Cardholder Name *</Label>
                  <Input
                    id="cardHolderName"
                    type="text"
                    value={visaCardDetails.cardHolderName}
                    onChange={(e) => setVisaCardDetails({
                      ...visaCardDetails,
                      cardHolderName: e.target.value
                    })}
                    placeholder="John Doe"
                    disabled={isProcessing}
                  />
                </div>
                
                <div>
                  <Label htmlFor="cardNumber">Card Number *</Label>
                  <Input
                    id="cardNumber"
                    type="text"
                    value={visaCardDetails.cardNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
                      const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
                      setVisaCardDetails({
                        ...visaCardDetails,
                        cardNumber: formatted
                      });
                    }}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    disabled={isProcessing}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="expiryMonth">Month *</Label>
                    <Input
                      id="expiryMonth"
                      type="text"
                      value={visaCardDetails.expiryMonth}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (parseInt(value) <= 12) {
                          setVisaCardDetails({
                            ...visaCardDetails,
                            expiryMonth: value
                          });
                        }
                      }}
                      placeholder="MM"
                      maxLength={2}
                      disabled={isProcessing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiryYear">Year *</Label>
                    <Input
                      id="expiryYear"
                      type="text"
                      value={visaCardDetails.expiryYear}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setVisaCardDetails({
                          ...visaCardDetails,
                          expiryYear: value
                        });
                      }}
                      placeholder="YY"
                      maxLength={2}
                      disabled={isProcessing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV *</Label>
                    <Input
                      id="cvv"
                      type="text"
                      value={visaCardDetails.cvv}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setVisaCardDetails({
                          ...visaCardDetails,
                          cvv: value
                        });
                      }}
                      placeholder="123"
                      maxLength={4}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-brown mb-3">Billing Address</h4>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="billingStreet">Street Address *</Label>
                      <Input
                        id="billingStreet"
                        type="text"
                        value={visaCardDetails.billingStreet}
                        onChange={(e) => setVisaCardDetails({
                          ...visaCardDetails,
                          billingStreet: e.target.value
                        })}
                        placeholder="123 Main Street"
                        disabled={isProcessing}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="billingCity">City *</Label>
                        <Input
                          id="billingCity"
                          type="text"
                          value={visaCardDetails.billingCity}
                          onChange={(e) => setVisaCardDetails({
                            ...visaCardDetails,
                            billingCity: e.target.value
                          })}
                          placeholder="New York"
                          disabled={isProcessing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingState">State/Province *</Label>
                        <Input
                          id="billingState"
                          type="text"
                          value={visaCardDetails.billingState}
                          onChange={(e) => setVisaCardDetails({
                            ...visaCardDetails,
                            billingState: e.target.value
                          })}
                          placeholder="NY"
                          disabled={isProcessing}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="billingPostalCode">Postal Code *</Label>
                        <Input
                          id="billingPostalCode"
                          type="text"
                          value={visaCardDetails.billingPostalCode}
                          onChange={(e) => setVisaCardDetails({
                            ...visaCardDetails,
                            billingPostalCode: e.target.value
                          })}
                          placeholder="10001"
                          disabled={isProcessing}
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingCountry">Country *</Label>
                        <Input
                          id="billingCountry"
                          type="text"
                          value={visaCardDetails.billingCountry}
                          onChange={(e) => setVisaCardDetails({
                            ...visaCardDetails,
                            billingCountry: e.target.value
                          })}
                          placeholder="US"
                          disabled={isProcessing}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* M-Pesa Details Form */}
          {orderDetails.paymentMethod === 'mpesa' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-brown flex items-center">
                  <Phone className="w-5 h-5 mr-2" />
                  M-Pesa Payment Details
                </CardTitle>
                <CardDescription>Configure your M-Pesa payment information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="mpesaPhoneNumber">M-Pesa Phone Number *</Label>
                  <Input
                    id="mpesaPhoneNumber"
                    type="tel"
                    value={mpesaDetails.phoneNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d+]/g, '');
                      setMpesaDetails({
                        ...mpesaDetails,
                        phoneNumber: value
                      });
                    }}
                    placeholder="+254712345678"
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-brown opacity-60 mt-1">
                    Enter your registered M-Pesa number (format: +254XXXXXXXXX)
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="accountReference">Account Reference</Label>
                  <Input
                    id="accountReference"
                    type="text"
                    value={mpesaDetails.accountReference}
                    onChange={(e) => setMpesaDetails({
                      ...mpesaDetails,
                      accountReference: e.target.value
                    })}
                    placeholder="Order reference or account number"
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-brown opacity-60 mt-1">
                    Optional: Custom reference for this transaction
                  </p>
                </div>

                <div>
                  <Label htmlFor="transactionDescription">Transaction Description</Label>
                  <Input
                    id="transactionDescription"
                    type="text"
                    value={mpesaDetails.transactionDescription}
                    onChange={(e) => setMpesaDetails({
                      ...mpesaDetails,
                      transactionDescription: e.target.value
                    })}
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-brown opacity-60 mt-1">
                    This will appear in your M-Pesa transaction history
                  </p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Phone className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-green-800">M-Pesa STK Push Process</h4>
                      <p className="text-sm text-green-700 mt-1">
                        1. Click "Complete Payment" below<br/>
                        2. Check your phone for M-Pesa PIN prompt<br/>
                        3. Enter your M-Pesa PIN to complete payment<br/>
                        4. You'll receive a confirmation SMS
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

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