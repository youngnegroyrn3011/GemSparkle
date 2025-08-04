// Re-export shared types for convenience
import type {
  Product,
  InsertProduct,
  CartItem,
  InsertCartItem,
  Order,
  InsertOrder,
  Admin,
  InsertAdmin,
  ProductImage,
  InsertProductImage,
} from "@shared/schema";

export type {
  Product,
  InsertProduct,
  CartItem,
  InsertCartItem,
  Order,
  InsertOrder,
  Admin,
  InsertAdmin,
  ProductImage,
  InsertProductImage,
};

// Additional frontend-specific types
export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export interface PayPalOrderData {
  intent: string;
  amount: string;
  currency: string;
}

export type UploadedImage = {
  id: string;
  imageUrl: string;
  name: string;
  description: string | null;
  price: number | null;
  stock: boolean;
  category: string | null;
  isProduct: boolean;
  createdAt: Date | null;
};

export type InsertUploadedImage = {
  imageUrl: string;
  name: string;
  description?: string;
  price?: number;
  stock?: boolean;
  category?: string;
  isProduct?: boolean;
};
