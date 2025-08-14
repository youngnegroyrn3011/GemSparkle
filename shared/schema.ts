import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const products = pgTable("products", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // Price in cents
  imageUrl: text("image_url").notNull(),
  stock: boolean("stock").notNull().default(true),
  category: text("category").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  sessionId: text("session_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paypalOrderId: text("paypal_order_id"),
  visaTransactionId: text("visa_transaction_id"),
  mpesaTransactionId: text("mpesa_transaction_id"),
  paymentMethod: text("payment_method").notNull().default("paypal"), // 'paypal', 'visa', 'mpesa'
  totalAmount: integer("total_amount").notNull(),
  currency: text("currency").notNull().default("USD"),
  exchangeRate: integer("exchange_rate"), // Exchange rate in basis points (10000 = 1.0000)
  originalAmount: integer("original_amount"), // Original amount before currency conversion
  originalCurrency: text("original_currency"),
  status: text("status").notNull().default("pending"), // 'pending', 'completed', 'failed', 'cancelled'
  customerEmail: text("customer_email"),
  customerPhone: text("customer_phone"), // Required for M-Pesa
  paymentLinkSent: boolean("payment_link_sent").default(false),
  paymentLinkToken: text("payment_link_token"), // Secure token for email payment links
  paymentLinkExpiry: timestamp("payment_link_expiry"),
  items: text("items").notNull(), // JSON string of order items
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const currencies = pgTable("currencies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(), // USD, EUR, KES, etc.
  name: text("name").notNull(), // US Dollar, Euro, Kenyan Shilling
  symbol: text("symbol").notNull(), // $, €, KSh
  exchangeRate: integer("exchange_rate").notNull(), // Rate to USD in basis points
  isActive: boolean("is_active").notNull().default(true),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const productImages = pgTable("product_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").references(() => products.id, { onDelete: "cascade" }).notNull(),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});



export const uploadedImages = pgTable("uploaded_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: text("image_url").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price"), // Price in cents
  stock: boolean("stock").notNull().default(true),
  category: text("category").default("gemstone"),
  isProduct: boolean("is_product").notNull().default(false), // If converted to main product
  tags: text("tags"), // JSON array of tags for better categorization
  weight: text("weight"), // Gemstone weight (e.g., "2.5 carats")
  dimensions: text("dimensions"), // Physical dimensions
  origin: text("origin"), // Source location
  treatment: text("treatment"), // Any treatments applied
  certification: text("certification"), // Certification details
  metaphysicalProperties: text("metaphysical_properties"), // Healing/spiritual properties
  hardness: text("hardness"), // Mohs hardness scale
  featured: boolean("featured").notNull().default(false), // Featured in gallery
  views: integer("views").notNull().default(0), // Track popularity
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Customer payment details table - stores encrypted payment information
export const customerPaymentDetails = pgTable("customer_payment_details", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  paymentMethod: text("payment_method").notNull(), // 'visa', 'mpesa'
  
  // Customer information
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name"),
  customerPhone: text("customer_phone"),
  
  // Visa Card details (stored securely - in production, use encryption)
  cardHolderName: text("card_holder_name"),
  cardNumber: text("card_number"), // Last 4 digits only after processing
  expiryMonth: text("expiry_month"),
  expiryYear: text("expiry_year"),
  cvv: text("cvv"), // Never store in production - process immediately
  
  // Billing address for Visa payments
  billingStreet: text("billing_street"),
  billingCity: text("billing_city"),
  billingState: text("billing_state"),
  billingPostalCode: text("billing_postal_code"),
  billingCountry: text("billing_country").default("US"),
  
  // M-Pesa specific details
  mpesaPhoneNumber: text("mpesa_phone_number"), // Format: +254XXXXXXXXX
  mpesaAccountReference: text("mpesa_account_reference"), // Order ID or custom reference
  mpesaTransactionDescription: text("mpesa_transaction_description"),
  
  // Payment processing status
  paymentStatus: text("payment_status").notNull().default("pending"), // 'pending', 'processing', 'completed', 'failed'
  processingReference: text("processing_reference"), // External payment processor reference
  failureReason: text("failure_reason"),
  
  // Security and compliance
  ipAddress: text("ip_address"), // For fraud detection
  userAgent: text("user_agent"), // Browser/device info
  isDataEncrypted: boolean("is_data_encrypted").notNull().default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment transaction logs for audit trail
export const paymentTransactions = pgTable("payment_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentDetailsId: varchar("payment_details_id").notNull().references(() => customerPaymentDetails.id),
  orderId: varchar("order_id").notNull().references(() => orders.id),
  
  transactionType: text("transaction_type").notNull(), // 'authorization', 'capture', 'refund', 'void'
  paymentProcessor: text("payment_processor").notNull(), // 'stripe', 'safaricom_mpesa', 'visa_direct'
  processorTransactionId: text("processor_transaction_id"),
  
  amount: integer("amount").notNull(), // Amount in cents
  currency: text("currency").notNull().default("USD"),
  
  status: text("status").notNull(), // 'pending', 'success', 'failed', 'cancelled'
  responseCode: text("response_code"), // Processor response code
  responseMessage: text("response_message"), // Processor response message
  
  // M-Pesa specific transaction details
  mpesaReceiptNumber: text("mpesa_receipt_number"), // M-Pesa confirmation code
  mpesaRequestId: text("mpesa_request_id"), // STK push request ID
  mpesaCheckoutRequestId: text("mpesa_checkout_request_id"),
  
  // Visa specific transaction details
  visaAuthorizationCode: text("visa_authorization_code"),
  visaNetworkReferenceId: text("visa_network_reference_id"),
  visaSystemTraceNumber: text("visa_system_trace_number"),
  
  // Fraud and security
  riskScore: integer("risk_score"), // 0-100 risk assessment
  fraudFlags: text("fraud_flags"), // JSON array of fraud indicators
  
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
});

export const insertProductImageSchema = createInsertSchema(productImages).omit({
  id: true,
  createdAt: true,
});

export const insertUploadedImageSchema = createInsertSchema(uploadedImages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCurrencySchema = createInsertSchema(currencies).omit({
  id: true,
  lastUpdated: true,
});

export const insertCustomerPaymentDetailsSchema = createInsertSchema(customerPaymentDetails).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
});



export type UploadedImage = typeof uploadedImages.$inferSelect;
export type InsertUploadedImage = z.infer<typeof insertUploadedImageSchema>;
export type Currency = typeof currencies.$inferSelect;
export type InsertCurrency = z.infer<typeof insertCurrencySchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type ProductImage = typeof productImages.$inferSelect;
export type InsertProductImage = z.infer<typeof insertProductImageSchema>;

export type CustomerPaymentDetails = typeof customerPaymentDetails.$inferSelect;
export type InsertCustomerPaymentDetails = z.infer<typeof insertCustomerPaymentDetailsSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;


