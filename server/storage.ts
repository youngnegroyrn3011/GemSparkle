import { 
  type Product, 
  type InsertProduct,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type Admin,
  type InsertAdmin,
  type ProductImage,
  type InsertProductImage,
  type UploadedImage,
  type InsertUploadedImage,
  type Currency,
  type InsertCurrency,
  type CustomerPaymentDetails,
  type InsertCustomerPaymentDetails,
  type PaymentTransaction,
  type InsertPaymentTransaction,
  products,
  cartItems,
  orders,
  admins,
  productImages,
  uploadedImages,
  currencies,
  customerPaymentDetails,
  paymentTransactions
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, ilike, or, sql } from "drizzle-orm";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Cart
  getCartItems(sessionId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(id: string): Promise<boolean>;
  clearCart(sessionId: string): Promise<void>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByPaymentToken(token: string): Promise<Order | undefined>;
  updateOrderStatus(id: string, status: string, paypalOrderId?: string, visaTransactionId?: string, mpesaTransactionId?: string): Promise<Order | undefined>;
  updateOrderPaymentLink(id: string, token: string, expiry: Date): Promise<Order | undefined>;
  
  // Admin
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  
  // Product Images
  getProductImages(productId: string): Promise<ProductImage[]>;
  addProductImage(image: InsertProductImage): Promise<ProductImage>;
  updateProductImage(id: string, updates: Partial<InsertProductImage>): Promise<ProductImage | undefined>;
  deleteProductImage(id: string): Promise<boolean>;
  reorderProductImages(productId: string, imageIds: string[]): Promise<void>;
  
  // Uploaded Images
  getUploadedImages(): Promise<UploadedImage[]>;
  getUploadedImage(id: string): Promise<UploadedImage | undefined>;
  createUploadedImage(image: InsertUploadedImage): Promise<UploadedImage>;
  updateUploadedImage(id: string, updates: Partial<InsertUploadedImage>): Promise<UploadedImage | undefined>;
  deleteUploadedImage(id: string): Promise<boolean>;
  convertToProduct(imageId: string): Promise<Product | undefined>;
  getFeaturedImages(): Promise<UploadedImage[]>;
  incrementImageViews(id: string): Promise<void>;
  searchImages(query: string, category?: string): Promise<UploadedImage[]>;
  
  // Payment Details
  createPaymentDetails(details: InsertCustomerPaymentDetails): Promise<CustomerPaymentDetails>;
  getPaymentDetails(orderId: string): Promise<CustomerPaymentDetails | undefined>;
  updatePaymentDetailsStatus(id: string, status: string, failureReason?: string): Promise<CustomerPaymentDetails | undefined>;
  
  // Payment Transactions
  createPaymentTransaction(transaction: InsertPaymentTransaction): Promise<PaymentTransaction>;
  getPaymentTransactions(orderId: string): Promise<PaymentTransaction[]>;
  updateTransactionStatus(id: string, status: string, responseCode?: string, responseMessage?: string): Promise<PaymentTransaction | undefined>;
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize database data on startup
    this.initializeData().catch(console.error);
  }

  async initializeData() {
    try {
      // Check if we already have data
      const existingProducts = await db.select().from(products).limit(1);
      if (existingProducts.length > 0) {
        return; // Data already exists
      }

      // Initialize products
      const initialProducts = [
        {
          id: "charoite",
          name: "Charoite Pair",
          description: "Exceptional rare charoite pair showcasing the signature lavender-purple swirls unique to Siberian deposits. These specimens feature chatoyant silky luster with intricate feathery patterns. Known as the 'Stone of Transformation' - perfect for collectors seeking rare metaphysical pieces. Size: 3-4cm each. Hardness: 5-6 Mohs.",
          price: 2850,
          imageUrl: "/attached_assets/Charoite_1754296426309.png",
          stock: false,
          category: "Rare Specimens",
        },
        {
          id: "citrine",
          name: "Citrine Collection",
          description: "Premium heat-treated Brazilian citrine collection featuring golden honey tones with exceptional clarity. November birthstone associated with wealth manifestation and solar plexus chakra healing. Natural points and tumbled stones included. Origin: Brazil. Heat-enhanced for deeper golden color. Size range: 2-5cm.",
          price: 1995,
          imageUrl: "/attached_assets/Citrine_1754296426309.png",
          stock: true,
          category: "Birthstones", 
        },
        {
          id: "phantom-quartz",
          name: "Phantom Quartz",
          description: "Museum-quality phantom quartz displaying distinct chlorite phantoms within clear quartz matrix. These green mineral inclusions create visible 'ghosts' showing ancient growth patterns over millions of years. Arkansas origin. Perfect for meditation and energy work. Specimen grade clarity. Size: 6-8cm tall.",
          price: 2475,
          imageUrl: "/attached_assets/Phantom quartz_1754296426310.png",
          stock: true,
          category: "Raw Crystals",
        },
        {
          id: "smoky-quartz",
          name: "Smoky Quartz Trio",
          description: "Stunning smoky quartz crystal trio from the Swiss Alps featuring natural irradiation-induced coloring from pale gray to deep cognac. Double-terminated points with excellent transparency and minimal inclusions. Powerful grounding crystals for root chakra work and electromagnetic protection. Collector-grade specimens. Combined weight: 450g.",
          price: 2925,
          imageUrl: "/attached_assets/Smoky quartz_1754296426311.png",
          stock: true,
          category: "Healing Stones",
        }
      ];

      await db.insert(products).values(initialProducts);

      // Initialize default admin
      await db.insert(admins).values({
        id: "admin-1",
        username: "Nigel_Yrn",
        password: "Qwezx123@#",
      });

      // Initialize sample uploaded images
      const sampleUploadedImages = [
        {
          id: "upload-agate-001",
          imageUrl: "/attached_assets/Agate_1754296426306.png",
          name: "Premium Agate Specimen",
          description: "Beautiful banded agate with natural earth tones and translucent layers",
          price: 3500,
          stock: true,
          category: "Healing Stones",
          isProduct: false,
          tags: "agate,banded,earth-tones,translucent",
          weight: "245g",
          dimensions: "8.5cm x 6.2cm x 3.1cm",
          origin: "Brazil",
          treatment: "Natural - No treatments",
          certification: null,
          metaphysicalProperties: "Grounding and stability, emotional healing",
          hardness: "6.5-7 Mohs",
          featured: true,
          views: 127,
        },
        {
          id: "upload-amber-001",
          imageUrl: "/attached_assets/Amber Red_1754296426307.png",
          name: "Baltic Amber Red",
          description: "Rare red Baltic amber with natural inclusions and exceptional clarity",
          price: 7500,
          stock: true,
          category: "Rare Specimens",
          isProduct: false,
          tags: "amber,baltic,red,inclusions,fossil",
          weight: "12.3g",
          dimensions: "3.2cm x 2.1cm x 1.8cm",
          origin: "Baltic Sea Region",
          treatment: "Natural - No treatments",
          certification: "Gemological Institute certified",
          metaphysicalProperties: "Life force energy, healing, protection",
          hardness: "2-2.5 Mohs",
          featured: false,
          views: 89,
        },
        {
          id: "upload-aquamarine-001",
          imageUrl: "/attached_assets/Aquamarine_1754296426308.png",
          name: "Aquamarine Crystal",
          description: "Clear blue aquamarine crystal with excellent transparency and natural hexagonal form",
          price: 4800,
          stock: false,
          category: "Birthstones",
          isProduct: true,
          tags: "aquamarine,blue,crystal,march-birthstone",
          weight: "186g",
          dimensions: "7.1cm x 4.5cm x 4.2cm",
          origin: "Madagascar",
          treatment: "Natural - No treatments",
          certification: null,
          metaphysicalProperties: "Communication, courage, clarity",
          hardness: "7.5-8 Mohs",
          featured: true,
          views: 203,
        }
      ];

      await db.insert(uploadedImages).values(sampleUploadedImages);
      console.log("Database initialized with sample data");
    } catch (error) {
      console.error("Error initializing database data:", error);
    }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const [product] = await db.insert(products).values({
      ...productData,
      id,
      stock: productData.stock ?? true,
    }).returning();
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const [product] = await db.update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Cart
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  async addToCart(itemData: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db.insert(cartItems).values({
      ...itemData,
      quantity: itemData.quantity ?? 1,
    }).returning();
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const [cartItem] = await db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id: string): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return (result.rowCount || 0) > 0;
  }

  async clearCart(sessionId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  // Orders
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values({
      ...orderData,
      status: orderData.status ?? "pending",
    }).returning();
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByPaymentToken(token: string): Promise<Order | undefined> {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.paymentLinkToken, token));
    
    return order;
  }

  async updateOrderStatus(id: string, status: string, paypalOrderId?: string, visaTransactionId?: string, mpesaTransactionId?: string): Promise<Order | undefined> {
    const updateData: any = { status, updatedAt: new Date() };
    
    if (paypalOrderId) updateData.paypalOrderId = paypalOrderId;
    if (visaTransactionId) updateData.visaTransactionId = visaTransactionId;
    if (mpesaTransactionId) updateData.mpesaTransactionId = mpesaTransactionId;

    const [order] = await db.update(orders)
      .set(updateData)
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async updateOrderPaymentLink(id: string, token: string, expiry: Date): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ 
        paymentLinkToken: token,
        paymentLinkExpiry: expiry,
        paymentLinkSent: true,
        updatedAt: new Date()
      })
      .where(eq(orders.id, id))
      .returning();
    
    return updatedOrder;
  }

  // Admin
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin;
  }

  async createAdmin(adminData: InsertAdmin): Promise<Admin> {
    const [admin] = await db.insert(admins).values(adminData).returning();
    return admin;
  }

  // Product Images methods
  async getProductImages(productId: string): Promise<ProductImage[]> {
    return await db.select().from(productImages)
      .where(eq(productImages.productId, productId))
      .orderBy(productImages.sortOrder);
  }

  async addProductImage(image: InsertProductImage): Promise<ProductImage> {
    const [newImage] = await db.insert(productImages).values(image).returning();
    return newImage;
  }

  async updateProductImage(id: string, updates: Partial<InsertProductImage>): Promise<ProductImage | undefined> {
    const [updatedImage] = await db.update(productImages)
      .set(updates)
      .where(eq(productImages.id, id))
      .returning();
    return updatedImage;
  }

  async deleteProductImage(id: string): Promise<boolean> {
    const result = await db.delete(productImages).where(eq(productImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  async reorderProductImages(productId: string, imageIds: string[]): Promise<void> {
    for (let i = 0; i < imageIds.length; i++) {
      await db.update(productImages)
        .set({ sortOrder: i })
        .where(and(eq(productImages.id, imageIds[i]), eq(productImages.productId, productId)));
    }
  }

  // Uploaded Images methods
  async getUploadedImages(): Promise<UploadedImage[]> {
    return await db.select().from(uploadedImages).orderBy(uploadedImages.createdAt);
  }

  async createUploadedImage(imageData: InsertUploadedImage): Promise<UploadedImage> {
    const [image] = await db.insert(uploadedImages).values({
      ...imageData,
      stock: imageData.stock ?? true,
      isProduct: imageData.isProduct ?? false,
      featured: imageData.featured ?? false,
      views: 0,
    }).returning();
    return image;
  }

  async updateUploadedImage(id: string, updates: Partial<InsertUploadedImage>): Promise<UploadedImage | undefined> {
    const [updatedImage] = await db.update(uploadedImages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(uploadedImages.id, id))
      .returning();
    return updatedImage;
  }

  async deleteUploadedImage(id: string): Promise<boolean> {
    const result = await db.delete(uploadedImages).where(eq(uploadedImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  async convertToProduct(imageId: string): Promise<Product | undefined> {
    const [image] = await db.select().from(uploadedImages).where(eq(uploadedImages.id, imageId));
    if (!image || !image.price || !image.name) return undefined;

    // Create a new product from the uploaded image
    const [product] = await db.insert(products).values({
      id: randomUUID(),
      name: image.name,
      description: image.description || "",
      price: image.price,
      imageUrl: image.imageUrl,
      stock: image.stock,
      category: image.category || "gemstone",
    }).returning();
    
    // Mark the uploaded image as converted
    await db.update(uploadedImages)
      .set({ isProduct: true, updatedAt: new Date() })
      .where(eq(uploadedImages.id, imageId));
    
    return product;
  }

  async getUploadedImage(id: string): Promise<UploadedImage | undefined> {
    const [image] = await db.select().from(uploadedImages).where(eq(uploadedImages.id, id));
    return image;
  }

  async getFeaturedImages(): Promise<UploadedImage[]> {
    return await db.select().from(uploadedImages)
      .where(eq(uploadedImages.featured, true))
      .orderBy(uploadedImages.createdAt);
  }

  async incrementImageViews(id: string): Promise<void> {
    await db.update(uploadedImages)
      .set({ 
        views: sql`${uploadedImages.views} + 1`,
        updatedAt: new Date()
      })
      .where(eq(uploadedImages.id, id));
  }

  async searchImages(query: string, category?: string): Promise<UploadedImage[]> {
    let whereCondition = or(
      ilike(uploadedImages.name, `%${query}%`),
      ilike(uploadedImages.description, `%${query}%`),
      ilike(uploadedImages.tags, `%${query}%`),
      ilike(uploadedImages.origin, `%${query}%`)
    );

    if (category) {
      whereCondition = and(whereCondition, eq(uploadedImages.category, category));
    }

    return await db.select().from(uploadedImages)
      .where(whereCondition)
      .orderBy(uploadedImages.createdAt);
  }

  // Payment Details methods
  async createPaymentDetails(details: InsertCustomerPaymentDetails): Promise<CustomerPaymentDetails> {
    const [paymentDetails] = await db.insert(customerPaymentDetails).values({
      ...details,
      paymentStatus: details.paymentStatus || 'pending',
      isDataEncrypted: details.isDataEncrypted || false,
    }).returning();
    return paymentDetails;
  }

  async getPaymentDetails(orderId: string): Promise<CustomerPaymentDetails | undefined> {
    const [details] = await db.select().from(customerPaymentDetails)
      .where(eq(customerPaymentDetails.orderId, orderId));
    return details;
  }

  async updatePaymentDetailsStatus(id: string, status: string, failureReason?: string): Promise<CustomerPaymentDetails | undefined> {
    const [updatedDetails] = await db.update(customerPaymentDetails)
      .set({ 
        paymentStatus: status,
        failureReason,
        updatedAt: new Date()
      })
      .where(eq(customerPaymentDetails.id, id))
      .returning();
    return updatedDetails;
  }

  // Payment Transaction methods
  async createPaymentTransaction(transaction: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const [paymentTransaction] = await db.insert(paymentTransactions).values({
      ...transaction,
      status: transaction.status || 'pending',
    }).returning();
    return paymentTransaction;
  }

  async getPaymentTransactions(orderId: string): Promise<PaymentTransaction[]> {
    return await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.orderId, orderId))
      .orderBy(paymentTransactions.createdAt);
  }

  async updateTransactionStatus(id: string, status: string, responseCode?: string, responseMessage?: string): Promise<PaymentTransaction | undefined> {
    const [updatedTransaction] = await db.update(paymentTransactions)
      .set({ 
        status,
        responseCode,
        responseMessage,
        processedAt: new Date()
      })
      .where(eq(paymentTransactions.id, id))
      .returning();
    return updatedTransaction;
  }
}

export const storage = new DatabaseStorage();
