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
  type InsertUploadedImage
} from "@shared/schema";
import { randomUUID } from "crypto";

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
  updateOrderStatus(id: string, status: string, paypalOrderId?: string): Promise<Order | undefined>;
  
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
}

export class MemStorage implements IStorage {
  private products: Map<string, Product> = new Map();
  private cartItems: Map<string, CartItem> = new Map();
  private orders: Map<string, Order> = new Map();
  private admins: Map<string, Admin> = new Map();
  private productImages: Map<string, ProductImage> = new Map();
  private uploadedImages: Map<string, UploadedImage> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize products based on uploaded gemstone images
    const initialProducts: Product[] = [
      {
        id: "charoite",
        name: "Charoite Pair",
        description: "Exceptional rare charoite pair showcasing the signature lavender-purple swirls unique to Siberian deposits. These specimens feature chatoyant silky luster with intricate feathery patterns. Known as the 'Stone of Transformation' - perfect for collectors seeking rare metaphysical pieces. Size: 3-4cm each. Hardness: 5-6 Mohs.",
        price: 2850, // $28.50 in cents
        imageUrl: "/attached_assets/Charoite_1754296426309.png",
        stock: false, // Out of stock as shown in design
        category: "Rare Specimens",
        createdAt: new Date(),
      },
      {
        id: "citrine",
        name: "Citrine Collection",
        description: "Premium heat-treated Brazilian citrine collection featuring golden honey tones with exceptional clarity. November birthstone associated with wealth manifestation and solar plexus chakra healing. Natural points and tumbled stones included. Origin: Brazil. Heat-enhanced for deeper golden color. Size range: 2-5cm.",
        price: 1995, // $19.95 in cents
        imageUrl: "/attached_assets/Citrine_1754296426309.png",
        stock: true,
        category: "Birthstones",
        createdAt: new Date(),
      },
      {
        id: "phantom-quartz",
        name: "Phantom Quartz",
        description: "Museum-quality phantom quartz displaying distinct chlorite phantoms within clear quartz matrix. These green mineral inclusions create visible 'ghosts' showing ancient growth patterns over millions of years. Arkansas origin. Perfect for meditation and energy work. Specimen grade clarity. Size: 6-8cm tall.",
        price: 2475, // $24.75 in cents
        imageUrl: "/attached_assets/Phantom quartz_1754296426310.png",
        stock: true,
        category: "Raw Crystals",
        createdAt: new Date(),
      },
      {
        id: "smoky-quartz",
        name: "Smoky Quartz Trio",
        description: "Stunning smoky quartz crystal trio from the Swiss Alps featuring natural irradiation-induced coloring from pale gray to deep cognac. Double-terminated points with excellent transparency and minimal inclusions. Powerful grounding crystals for root chakra work and electromagnetic protection. Collector-grade specimens. Combined weight: 450g.",
        price: 2925, // $29.25 in cents
        imageUrl: "/attached_assets/Smoky quartz_1754296426311.png",
        stock: true,
        category: "Healing Stones",
        createdAt: new Date(),
      },
    ];

    initialProducts.forEach(product => {
      this.products.set(product.id, product);
    });

    // Initialize default admin
    const defaultAdmin: Admin = {
      id: "admin-1",
      username: "Nigel_Yrn",
      password: "Qwezx123@#", // In production, this should be hashed
      createdAt: new Date(),
    };
    this.admins.set(defaultAdmin.id, defaultAdmin);

    // Initialize sample uploaded images for gallery management
    const sampleUploadedImages: UploadedImage[] = [
      {
        id: "upload-agate-001",
        imageUrl: "/attached_assets/Agate_1754296426306.png",
        name: "Premium Agate Specimen",
        description: "Beautiful banded agate with natural earth tones and translucent layers",
        price: 3500, // $35.00 in cents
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
        createdAt: new Date('2024-08-01T10:30:00'),
        updatedAt: new Date('2024-08-01T10:30:00'),
      },
      {
        id: "upload-amber-001",
        imageUrl: "/attached_assets/Amber Red_1754296426307.png",
        name: "Baltic Amber Red",
        description: "Rare red Baltic amber with natural inclusions and exceptional clarity",
        price: 7500, // $75.00 in cents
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
        createdAt: new Date('2024-07-28T14:15:00'),
        updatedAt: new Date('2024-07-28T14:15:00'),
      },
      {
        id: "upload-aquamarine-001",
        imageUrl: "/attached_assets/Aquamarine_1754296426308.png",
        name: "Aquamarine Crystal",
        description: "Clear blue aquamarine crystal with excellent transparency and natural hexagonal form",
        price: 4800, // $48.00 in cents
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
        createdAt: new Date('2024-07-25T09:45:00'),
        updatedAt: new Date('2024-08-02T16:20:00'),
      }
    ];

    // Add sample uploaded images to storage
    sampleUploadedImages.forEach(image => {
      this.uploadedImages.set(image.id, image);
    });
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...productData,
      id,
      createdAt: new Date(),
      stock: productData.stock ?? true,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Cart
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
  }

  async addToCart(itemData: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const cartItem: CartItem = {
      ...itemData,
      id,
      createdAt: new Date(),
      quantity: itemData.quantity ?? 1,
    };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;

    const updatedItem = { ...item, quantity };
    this.cartItems.set(id, updatedItem);
    return updatedItem;
  }

  async removeFromCart(id: string): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<void> {
    const items = await this.getCartItems(sessionId);
    items.forEach(item => this.cartItems.delete(item.id));
  }

  // Orders
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...orderData,
      id,
      createdAt: new Date(),
      status: orderData.status ?? "pending",
      paypalOrderId: orderData.paypalOrderId ?? null,
      customerEmail: orderData.customerEmail ?? null,
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async updateOrderStatus(id: string, status: string, paypalOrderId?: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder = { 
      ...order, 
      status, 
      ...(paypalOrderId && { paypalOrderId }) 
    };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Admin
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    return Array.from(this.admins.values()).find(admin => admin.username === username);
  }

  async createAdmin(adminData: InsertAdmin): Promise<Admin> {
    const id = randomUUID();
    const admin: Admin = {
      ...adminData,
      id,
      createdAt: new Date(),
    };
    this.admins.set(id, admin);
    return admin;
  }

  // Product Images methods
  async getProductImages(productId: string): Promise<ProductImage[]> {
    const images = Array.from(this.productImages.values())
      .filter(image => image.productId === productId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return images;
  }

  async addProductImage(image: InsertProductImage): Promise<ProductImage> {
    const id = randomUUID();
    const newImage: ProductImage = {
      id,
      productId: image.productId,
      imageUrl: image.imageUrl,
      altText: image.altText || null,
      sortOrder: image.sortOrder || null,
      createdAt: new Date(),
    };
    this.productImages.set(id, newImage);
    return newImage;
  }

  async updateProductImage(id: string, updates: Partial<InsertProductImage>): Promise<ProductImage | undefined> {
    const image = this.productImages.get(id);
    if (!image) return undefined;
    
    const updatedImage: ProductImage = { ...image, ...updates };
    this.productImages.set(id, updatedImage);
    return updatedImage;
  }

  async deleteProductImage(id: string): Promise<boolean> {
    return this.productImages.delete(id);
  }

  async reorderProductImages(productId: string, imageIds: string[]): Promise<void> {
    imageIds.forEach((imageId, index) => {
      const image = this.productImages.get(imageId);
      if (image && image.productId === productId) {
        this.productImages.set(imageId, { ...image, sortOrder: index });
      }
    });
  }

  // Uploaded Images methods
  async getUploadedImages(): Promise<UploadedImage[]> {
    return Array.from(this.uploadedImages.values())
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async createUploadedImage(imageData: InsertUploadedImage): Promise<UploadedImage> {
    const id = randomUUID();
    const image: UploadedImage = {
      id,
      imageUrl: imageData.imageUrl,
      name: imageData.name,
      description: imageData.description || null,
      price: imageData.price || null,
      stock: imageData.stock || true,
      category: imageData.category || null,
      isProduct: imageData.isProduct || false,
      tags: imageData.tags || null,
      weight: imageData.weight || null,
      dimensions: imageData.dimensions || null,
      origin: imageData.origin || null,
      treatment: imageData.treatment || null,
      certification: imageData.certification || null,
      metaphysicalProperties: imageData.metaphysicalProperties || null,
      hardness: imageData.hardness || null,
      featured: imageData.featured || false,
      views: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.uploadedImages.set(id, image);
    return image;
  }

  async updateUploadedImage(id: string, updates: Partial<InsertUploadedImage>): Promise<UploadedImage | undefined> {
    const image = this.uploadedImages.get(id);
    if (!image) return undefined;
    
    const updatedImage: UploadedImage = { 
      ...image, 
      ...updates,
      updatedAt: new Date()
    };
    this.uploadedImages.set(id, updatedImage);
    return updatedImage;
  }

  async deleteUploadedImage(id: string): Promise<boolean> {
    return this.uploadedImages.delete(id);
  }

  async convertToProduct(imageId: string): Promise<Product | undefined> {
    const image = this.uploadedImages.get(imageId);
    if (!image || !image.price || !image.name) return undefined;

    // Create a new product from the uploaded image
    const productId = randomUUID();
    const product: Product = {
      id: productId,
      name: image.name,
      description: image.description || "",
      price: image.price,
      imageUrl: image.imageUrl,
      stock: image.stock,
      category: image.category || "gemstone",
      createdAt: new Date(),
    };

    this.products.set(productId, product);
    
    // Mark the uploaded image as converted
    const updatedImage: UploadedImage = { 
      ...image, 
      isProduct: true,
      updatedAt: new Date()
    };
    this.uploadedImages.set(imageId, updatedImage);
    
    return product;
  }

  async getUploadedImage(id: string): Promise<UploadedImage | undefined> {
    return this.uploadedImages.get(id);
  }

  async getFeaturedImages(): Promise<UploadedImage[]> {
    return Array.from(this.uploadedImages.values())
      .filter(image => image.featured)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async incrementImageViews(id: string): Promise<void> {
    const image = this.uploadedImages.get(id);
    if (image) {
      const updatedImage = { 
        ...image, 
        views: (image.views || 0) + 1,
        updatedAt: new Date()
      };
      this.uploadedImages.set(id, updatedImage);
    }
  }

  async searchImages(query: string, category?: string): Promise<UploadedImage[]> {
    const allImages = Array.from(this.uploadedImages.values());
    const searchTerm = query.toLowerCase();
    
    return allImages.filter(image => {
      const matchesQuery = image.name.toLowerCase().includes(searchTerm) ||
                          (image.description && image.description.toLowerCase().includes(searchTerm)) ||
                          (image.tags && image.tags.toLowerCase().includes(searchTerm)) ||
                          (image.origin && image.origin.toLowerCase().includes(searchTerm));
      
      const matchesCategory = !category || image.category === category;
      
      return matchesQuery && matchesCategory;
    }).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }
}

export const storage = new MemStorage();
