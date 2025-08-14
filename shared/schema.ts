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

// Customer Reviews
export const customerReviews = pgTable("customer_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email"),
  rating: integer("rating").notNull(), // 1-5 stars
  reviewText: text("review_text"),
  isVerified: boolean("is_verified").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(true),
  helpfulCount: integer("helpful_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Product Analytics for Special Sections
export const productAnalytics = pgTable("product_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  totalReviews: integer("total_reviews").notNull().default(0),
  averageRating: integer("average_rating").notNull().default(0), // Rating * 100 for precision
  totalSales: integer("total_sales").notNull().default(0),
  viewCount: integer("view_count").notNull().default(0),
  lastReviewDate: timestamp("last_review_date"),
  isFreshFromMines: boolean("is_fresh_from_mines").notNull().default(false),
  isBestsellerOfMonth: boolean("is_bestseller_of_month").notNull().default(false),
  monthlyScore: integer("monthly_score").notNull().default(0), // Combined score for ranking
  updatedAt: timestamp("updated_at").defaultNow(),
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

export const insertCustomerReviewSchema = createInsertSchema(customerReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductAnalyticsSchema = createInsertSchema(productAnalytics).omit({
  id: true,
  updatedAt: true,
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

export type CustomerReview = typeof customerReviews.$inferSelect;
export type InsertCustomerReview = z.infer<typeof insertCustomerReviewSchema>;

export type ProductAnalytics = typeof productAnalytics.$inferSelect;
export type InsertProductAnalytics = z.infer<typeof insertProductAnalyticsSchema>;
