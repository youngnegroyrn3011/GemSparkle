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
