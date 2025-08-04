// Re-export shared types for convenience
export type {
  Product,
  InsertProduct,
  CartItem,
  InsertCartItem,
  Order,
  InsertOrder,
  Admin,
  InsertAdmin,
} from "@shared/schema";

// Additional frontend-specific types
export interface CartItemWithProduct extends CartItem {
  product?: Product;
}

export interface PayPalOrderData {
  intent: string;
  amount: string;
  currency: string;
}
