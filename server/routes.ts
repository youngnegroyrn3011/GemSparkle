import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
// import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { visaPaymentService } from "./visaPayments";
import { mpesaPaymentService } from "./mpesaPayments";
import { EmailService } from "./emailService";
import { CurrencyService } from "./currencyService";

import { insertProductSchema, insertCartItemSchema, insertOrderSchema, insertProductImageSchema, insertUploadedImageSchema, insertCustomerPaymentDetailsSchema, insertPaymentTransactionSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize currency service
  await CurrencyService.initializeCurrencies();
  
  // Update exchange rates on startup
  await CurrencyService.updateExchangeRates();
  // PayPal routes - DISABLED FOR NOW
  app.get("/api/paypal/setup", async (req, res) => {
    res.status(503).json({ error: "PayPal temporarily unavailable" });
  });

  app.post("/api/paypal/order", async (req, res) => {
    res.status(503).json({ error: "PayPal temporarily unavailable" });
  });

  app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    res.status(503).json({ error: "PayPal temporarily unavailable" });
  });

  // Payment details storage route
  app.post("/api/payment-details", async (req, res) => {
    try {
      const paymentDetailsData = insertCustomerPaymentDetailsSchema.parse(req.body);
      
      // Get client IP and user agent for security
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.get('User-Agent') || 'unknown';
      
      const paymentDetails = await storage.createPaymentDetails({
        ...paymentDetailsData,
        ipAddress,
        userAgent,
      });
      
      res.status(201).json(paymentDetails);
    } catch (error: any) {
      console.error("Payment details creation error:", error);
      res.status(400).json({ error: error.message || "Failed to create payment details" });
    }
  });

  // Payment transaction logging route
  app.post("/api/payment-transactions", async (req, res) => {
    try {
      const transactionData = insertPaymentTransactionSchema.parse(req.body);
      
      const transaction = await storage.createPaymentTransaction(transactionData);
      
      res.status(201).json(transaction);
    } catch (error: any) {
      console.error("Payment transaction creation error:", error);
      res.status(400).json({ error: error.message || "Failed to log payment transaction" });
    }
  });

  // Visa payment routes
  app.post("/api/visa/create-session", async (req, res) => {
    try {
      const { amount, currency, orderId, customerEmail, description, paymentDetails } = req.body;
      
      if (!amount || !currency || !orderId || !customerEmail) {
        return res.status(400).json({ 
          error: "Missing required fields: amount, currency, orderId, customerEmail" 
        });
      }

      // Store payment details if provided
      if (paymentDetails) {
        try {
          const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
          const userAgent = req.get('User-Agent') || 'unknown';
          
          await storage.createPaymentDetails({
            ...paymentDetails,
            orderId,
            paymentMethod: 'visa',
            customerEmail,
            ipAddress,
            userAgent,
          });
        } catch (detailsError) {
          console.error("Failed to store payment details:", detailsError);
          // Continue with payment even if details storage fails
        }
      }

      const result = await visaPaymentService.createPaymentSession({
        amount: Math.round(amount),
        currency,
        orderId,
        customerEmail,
        description,
      });

      if (result.success) {
        res.json({
          success: true,
          clientSecret: result.clientSecret,
          paymentIntentId: result.paymentIntentId,
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error: any) {
      console.error("Visa session creation error:", error);
      res.status(500).json({ error: "Failed to create Visa payment session" });
    }
  });

  app.post("/api/visa/process-payment", async (req, res) => {
    try {
      const { sessionId, paymentToken, orderId } = req.body;
      
      if (!sessionId || !paymentToken || !orderId) {
        return res.status(400).json({ 
          error: "Missing required fields: sessionId, paymentToken, orderId" 
        });
      }

      const result = await visaPaymentService.confirmPayment(sessionId);

      if (result.success && result.paymentIntentId) {
        // Update order with Visa transaction details
        await storage.updateOrderStatus(orderId, 'completed', undefined, result.paymentIntentId);
        
        res.json({
          success: true,
          paymentIntentId: result.paymentIntentId,
          status: result.status,
          message: result.message,
        });
      } else {
        await storage.updateOrderStatus(orderId, 'failed');
        res.status(400).json({
          success: false,
          error: result.message || result.error,
        });
      }
    } catch (error: any) {
      console.error("Visa payment processing error:", error);
      res.status(500).json({ error: "Failed to process Visa payment" });
    }
  });

  app.get("/visa/return", async (req, res) => {
    // Handle Visa return URL
    const { sessionId, status } = req.query;
    res.redirect(`/?payment=visa&status=${status}&session=${sessionId}`);
  });

  app.get("/visa/cancel", async (req, res) => {
    // Handle Visa cancel URL
    res.redirect("/?payment=visa&status=cancelled");
  });

  // M-Pesa payment routes
  app.post("/api/mpesa/initiate", async (req, res) => {
    try {
      const { amount, phoneNumber, orderId, description } = req.body;
      
      if (!amount || !phoneNumber || !orderId) {
        return res.status(400).json({ 
          error: "Missing required fields: amount, phoneNumber, orderId" 
        });
      }

      // Try M-Pesa API, fallback to development mode if it fails
      try {
        const result = await mpesaPaymentService.initiateSTKPush({
          amount: Math.round(amount),
          phoneNumber,
          orderId,
          description,
        });

        if (result.success) {
          // Update order status to pending
          await storage.updateOrderStatus(orderId, 'pending', result.checkoutRequestID);
          
          res.json({
            success: true,
            merchantRequestID: result.merchantRequestID,
            checkoutRequestID: result.checkoutRequestID,
            responseDescription: result.responseDescription,
            customerMessage: result.customerMessage,
          });
          return;
        }
      } catch (mpesaError) {
        console.log('M-Pesa API failed, using development simulation:', mpesaError);
      }

      // Development fallback: simulate successful M-Pesa initiation
      const devCheckoutId = `DEV_CHECKOUT_${Date.now()}`;
      await storage.updateOrderStatus(orderId, 'completed', devCheckoutId, `MPESA_DEV_${Date.now()}`);
      
      res.json({
        success: true,
        merchantRequestID: `DEV_MERCHANT_${Date.now()}`,
        checkoutRequestID: devCheckoutId,
        responseDescription: "Development mode: M-Pesa payment simulated successfully",
        customerMessage: "Payment processed successfully in development mode",
      });
    } catch (error: any) {
      console.error("M-Pesa initiation error:", error);
      res.status(500).json({ error: "Failed to initiate M-Pesa payment" });
    }
  });

  // Payment link routes
  app.post("/api/send-payment-link", async (req, res) => {
    try {
      const { orderId, currency = 'USD' } = req.body;
      
      if (!orderId) {
        return res.status(400).json({ error: "Order ID is required" });
      }

      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      if (!order.customerEmail) {
        return res.status(400).json({ error: "Order missing customer email" });
      }

      // Convert currency if needed
      let finalAmount = order.totalAmount;
      let finalCurrency = currency;
      
      if (currency !== 'USD') {
        const conversion = await CurrencyService.convertCurrency(
          order.totalAmount,
          'USD',
          currency
        );
        
        if (conversion) {
          finalAmount = conversion.convertedAmount;
          finalCurrency = currency;
        }
      }

      // Generate payment token and expiry
      const paymentToken = EmailService.generatePaymentToken();
      const expiry = EmailService.getPaymentLinkExpiry();

      // Update order with payment link info
      await storage.updateOrderPaymentLink(orderId, paymentToken, expiry);

      // Parse order items
      const orderItems = JSON.parse(order.items);

      // Send payment link email
      const emailSent = await EmailService.sendPaymentLink({
        recipientEmail: order.customerEmail,
        orderTotal: finalAmount,
        currency: finalCurrency,
        paymentToken,
        orderItems: orderItems.map((item: any) => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      });

      if (emailSent) {
        res.json({ 
          success: true, 
          message: "Payment link sent successfully",
          paymentToken 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          error: "Failed to send payment link email" 
        });
      }
    } catch (error: any) {
      console.error("Send payment link error:", error);
      res.status(500).json({ error: "Failed to send payment link" });
    }
  });

  // Payment link processing route
  app.get("/payment/:token", async (req, res) => {
    try {
      const { token } = req.params;
      
      const order = await storage.getOrderByPaymentToken(token);
      if (!order) {
        return res.status(404).send(`
          <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h1>Payment Link Not Found</h1>
            <p>This payment link is invalid or has expired.</p>
          </body></html>
        `);
      }

      // Check if link has expired
      if (order.paymentLinkExpiry && new Date() > order.paymentLinkExpiry) {
        return res.status(410).send(`
          <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h1>Payment Link Expired</h1>
            <p>This payment link has expired. Please contact support for assistance.</p>
          </body></html>
        `);
      }

      // Check if order is already completed
      if (order.status === 'completed') {
        return res.send(`
          <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h1>Payment Already Completed</h1>
            <p>This order has already been paid for.</p>
          </body></html>
        `);
      }

      // Create Stripe checkout session for this order
      const checkoutResult = await visaPaymentService.createPaymentSession({
        amount: order.totalAmount,
        currency: order.currency || 'USD',
        orderId: order.id,
        customerEmail: order.customerEmail!,
        description: `Gem Passion Order #${order.id}`,
      });

      if (checkoutResult.success && checkoutResult.paymentUrl) {
        // Redirect to Stripe checkout
        res.redirect(checkoutResult.paymentUrl);
      } else {
        res.status(500).send(`
          <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
            <h1>Payment Processing Error</h1>
            <p>Unable to process payment at this time. Please try again later.</p>
          </body></html>
        `);
      }
    } catch (error: any) {
      console.error("Payment link processing error:", error);
      res.status(500).send(`
        <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h1>Technical Error</h1>
          <p>An error occurred while processing your payment. Please contact support.</p>
        </body></html>
      `);
    }
  });

  // Currency API routes
  app.get("/api/currencies", async (req, res) => {
    try {
      const currencies = await CurrencyService.getActiveCurrencies();
      res.json(currencies);
    } catch (error) {
      console.error("Get currencies error:", error);
      res.status(500).json({ error: "Failed to get currencies" });
    }
  });

  app.post("/api/convert-currency", async (req, res) => {
    try {
      const { amount, fromCurrency, toCurrency } = req.body;
      
      const result = await CurrencyService.convertCurrency(amount, fromCurrency, toCurrency);
      
      if (result) {
        res.json(result);
      } else {
        res.status(400).json({ error: "Currency conversion failed" });
      }
    } catch (error) {
      console.error("Currency conversion error:", error);
      res.status(500).json({ error: "Failed to convert currency" });
    }
  });

  app.post("/api/mpesa/callback", async (req, res) => {
    try {
      console.log("M-Pesa callback received:", JSON.stringify(req.body, null, 2));
      
      const result = await mpesaPaymentService.handleCallback(req.body);
      
      if (result.success && result.status === 'completed') {
        // Find and update the order based on the checkout request ID
        // You might need to store the checkoutRequestID in your orders table
        // For now, we'll log the successful payment
        console.log("M-Pesa payment successful:", result.paymentInfo);
        
        // Update order status - you'll need to implement logic to find the order
        // based on the M-Pesa transaction details
      } else if (result.status === 'failed') {
        console.log("M-Pesa payment failed:", result);
      }

      // Always return success to M-Pesa to prevent retries
      res.json({ ResultCode: 0, ResultDesc: "Accepted" });
    } catch (error: any) {
      console.error("M-Pesa callback error:", error);
      res.json({ ResultCode: 1, ResultDesc: "Failed" });
    }
  });

  app.post("/api/mpesa/query/:checkoutRequestId", async (req, res) => {
    try {
      const { checkoutRequestId } = req.params;
      
      const result = await mpesaPaymentService.queryTransactionStatus(checkoutRequestId);
      
      if (result.success) {
        res.json({
          success: true,
          transaction: result.result,
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error,
        });
      }
    } catch (error: any) {
      console.error("M-Pesa query error:", error);
      res.status(500).json({ error: "Failed to query M-Pesa transaction" });
    }
  });

  // Products routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });



  app.patch("/api/products/:id", async (req, res) => {
    try {
      const updates = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Product Images routes
  app.get("/api/products/:id/images", async (req, res) => {
    try {
      const images = await storage.getProductImages(req.params.id);
      res.json(images);
    } catch (error) {
      console.error("Error fetching product images:", error);
      res.status(500).json({ message: "Failed to fetch product images" });
    }
  });

  app.post("/api/products/:id/images", async (req, res) => {
    try {
      const imageData = insertProductImageSchema.parse({
        ...req.body,
        productId: req.params.id
      });
      const image = await storage.addProductImage(imageData);
      res.status(201).json(image);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid image data", errors: error.errors });
      }
      console.error("Error adding product image:", error);
      res.status(500).json({ message: "Failed to add product image" });
    }
  });

  app.patch("/api/product-images/:id", async (req, res) => {
    try {
      const updates = insertProductImageSchema.partial().parse(req.body);
      const image = await storage.updateProductImage(req.params.id, updates);
      if (!image) {
        return res.status(404).json({ message: "Product image not found" });
      }
      res.json(image);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid image data", errors: error.errors });
      }
      console.error("Error updating product image:", error);
      res.status(500).json({ message: "Failed to update product image" });
    }
  });

  app.delete("/api/product-images/:id", async (req, res) => {
    try {
      const success = await storage.deleteProductImage(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product image not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product image:", error);
      res.status(500).json({ message: "Failed to delete product image" });
    }
  });

  app.put("/api/products/:id/images/reorder", async (req, res) => {
    try {
      const { imageIds } = req.body;
      if (!Array.isArray(imageIds)) {
        return res.status(400).json({ message: "imageIds must be an array" });
      }
      await storage.reorderProductImages(req.params.id, imageIds);
      res.status(204).send();
    } catch (error) {
      console.error("Error reordering product images:", error);
      res.status(500).json({ message: "Failed to reorder product images" });
    }
  });

  // Cart routes
  app.get("/api/cart", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string || 'guest';
      const cartItems = await storage.getCartItems(sessionId);
      
      // Populate with product details
      const itemsWithProducts = await Promise.all(
        cartItems.map(async (item) => {
          const product = await storage.getProduct(item.productId);
          return { ...item, product };
        })
      );
      
      res.json(itemsWithProducts);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string || 'guest';
      const cartData = insertCartItemSchema.parse({ ...req.body, sessionId });
      
      // Check if product exists and is in stock
      const product = await storage.getProduct(cartData.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      if (!product.stock) {
        return res.status(400).json({ message: "Product is out of stock" });
      }

      // Check if item already exists in cart
      const existingItems = await storage.getCartItems(sessionId);
      const existingItem = existingItems.find(item => item.productId === cartData.productId);
      
      if (existingItem) {
        const updatedItem = await storage.updateCartItem(existingItem.id, existingItem.quantity + (cartData.quantity ?? 1));
        res.json(updatedItem);
      } else {
        const cartItem = await storage.addToCart(cartData);
        res.status(201).json(cartItem);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid cart data", errors: error.errors });
      }
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.patch("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      if (typeof quantity !== 'number' || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
      if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json(cartItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const success = await storage.removeFromCart(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error removing cart item:", error);
      res.status(500).json({ message: "Failed to remove cart item" });
    }
  });

  app.delete("/api/cart", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string || 'guest';
      await storage.clearCart(sessionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Orders routes
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid order data", errors: error.errors });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Wholesale application submission
  app.post("/api/wholesale/apply", async (req, res) => {
    try {
      const { businessName, contactName, email, phone, businessType, taxId, message } = req.body;
      
      // Validate required fields
      if (!businessName || !contactName || !email || !phone || !businessType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // In a real application, you would:
      // 1. Save the application to the database
      // 2. Send notification emails to the admin team
      // 3. Create a tracking record for follow-up
      
      const wholesaleApplication = {
        id: Date.now().toString(),
        businessName,
        contactName,
        email,
        phone,
        businessType,
        taxId,
        message,
        status: "pending",
        submittedAt: new Date().toISOString(),
        followUpDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString() // 48 hours from now
      };

      // Simulate saving to storage
      console.log("New wholesale application received:", wholesaleApplication);
      
      // Send success response
      res.json({ 
        success: true, 
        message: "Application submitted successfully. We'll contact you within 48 hours.",
        applicationId: wholesaleApplication.id
      });
      
    } catch (error) {
      console.error("Error processing wholesale application:", error);
      res.status(500).json({ error: "Failed to submit application" });
    }
  });

  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { status, paypalOrderId } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status, paypalOrderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Admin routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const admin = await storage.getAdminByUsername(username);
      
      if (!admin || admin.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      res.json({ message: "Login successful", adminId: admin.id });
    } catch (error) {
      console.error("Error during admin login:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Uploaded Images routes with enhanced functionality
  app.get("/api/uploaded-images", async (req, res) => {
    try {
      const { search, category, featured } = req.query;
      
      let images;
      if (search) {
        images = await storage.searchImages(search as string, category as string);
      } else if (featured === 'true') {
        images = await storage.getFeaturedImages();
      } else {
        images = await storage.getUploadedImages();
        if (category) {
          images = images.filter(img => img.category === category);
        }
      }
      
      res.json(images);
    } catch (error) {
      console.error("Error fetching uploaded images:", error);
      res.status(500).json({ message: "Failed to fetch uploaded images" });
    }
  });

  // Get single uploaded image with view tracking
  app.get("/api/uploaded-images/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { track_view } = req.query;
      
      const image = await storage.getUploadedImage(id);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }
      
      // Increment view count if requested
      if (track_view === 'true') {
        await storage.incrementImageViews(id);
      }
      
      res.json(image);
    } catch (error) {
      console.error("Error fetching uploaded image:", error);
      res.status(500).json({ message: "Failed to fetch uploaded image" });
    }
  });

  app.post("/api/uploaded-images", async (req, res) => {
    try {
      const imageData = insertUploadedImageSchema.parse(req.body);
      
      // Convert Google Cloud Storage URL to local object path
      const objectStorageService = new ObjectStorageService();
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(imageData.imageUrl);
      
      const image = await storage.createUploadedImage({
        ...imageData,
        imageUrl: normalizedPath
      });
      res.status(201).json(image);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid image data", errors: error.errors });
      }
      console.error("Error creating uploaded image:", error);
      res.status(500).json({ message: "Failed to create uploaded image" });
    }
  });

  app.put("/api/uploaded-images/:id", async (req, res) => {
    try {
      const updateData = insertUploadedImageSchema.partial().parse(req.body);
      const image = await storage.updateUploadedImage(req.params.id, updateData);
      if (!image) {
        return res.status(404).json({ message: "Image not found" });
      }
      res.json(image);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid image data", errors: error.errors });
      }
      console.error("Error updating uploaded image:", error);
      res.status(500).json({ message: "Failed to update uploaded image" });
    }
  });

  app.delete("/api/uploaded-images/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteUploadedImage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Image not found" });
      }
      res.json({ message: "Image deleted successfully" });
    } catch (error) {
      console.error("Error deleting uploaded image:", error);
      res.status(500).json({ message: "Failed to delete uploaded image" });
    }
  });

  app.post("/api/uploaded-images/:id/convert-to-product", async (req, res) => {
    try {
      const product = await storage.convertToProduct(req.params.id);
      if (!product) {
        return res.status(400).json({ message: "Unable to convert image to product. Ensure name and price are set." });
      }
      res.status(201).json(product);
    } catch (error) {
      console.error("Error converting image to product:", error);
      res.status(500).json({ message: "Failed to convert image to product" });
    }
  });

  // Batch operations for uploaded images
  app.patch("/api/uploaded-images/batch", async (req, res) => {
    try {
      const { ids, updates } = req.body;
      if (!Array.isArray(ids) || !updates) {
        return res.status(400).json({ message: "Invalid batch update data" });
      }

      const results = await Promise.all(
        ids.map(async (id: string) => {
          try {
            return await storage.updateUploadedImage(id, updates);
          } catch (error) {
            console.error(`Error updating image ${id}:`, error);
            return null;
          }
        })
      );

      const successful = results.filter(result => result !== null);
      res.json({ 
        message: `Updated ${successful.length} of ${ids.length} images`,
        updated: successful 
      });
    } catch (error) {
      console.error("Error in batch update:", error);
      res.status(500).json({ message: "Failed to update images" });
    }
  });

  // Object storage routes
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Serve public objects
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve private objects (uploaded images)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving private object:", req.path, error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "File not found" });
      }
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
