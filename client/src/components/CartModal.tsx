import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { useCurrency } from "@/hooks/useCurrency";
import CheckoutModal from "./CheckoutModal";
import { useState } from "react";

interface CartModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CartModal({ open, onOpenChange }: CartModalProps) {
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId);
    toast({
      title: "Item Removed",
      description: "Item has been removed from your cart",
    });
  };

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantity(itemId, newQuantity);
  };

  const handleClearCart = () => {
    clearCart();
    toast({
      title: "Cart Cleared",
      description: "All items have been removed from your cart",
    });
  };

  const totalPrice = getTotalPrice();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-bold text-brown">
            Shopping Cart
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-shopping-cart text-4xl text-brown opacity-30 mb-4"></i>
              <p className="text-brown opacity-70">Your cart is empty</p>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border border-beige rounded-lg bg-white">
                  <div className="flex items-center space-x-4">
                    {item.product && (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div>
                      <h4 className="font-semibold text-brown">{item.product?.name}</h4>
                      <p className="text-sm text-brown opacity-70">
                        {formatPrice(item.product?.price || 0)} each
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <i className="fas fa-minus text-sm"></i>
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <i className="fas fa-plus text-sm"></i>
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gold">
                        {formatPrice((item.product?.price || 0) * item.quantity)}
                      </p>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-red-500 text-sm hover:text-red-700"
                      >
                        <i className="fas fa-trash mr-1"></i>Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="border-t border-beige pt-4 bg-beige rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold text-brown">Total:</span>
                  <span className="text-2xl font-bold text-gold">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <Button 
                    className="w-full bg-gold hover:bg-bronze text-white font-semibold py-3"
                    onClick={() => setCheckoutOpen(true)}
                  >
                    Checkout - {formatPrice(totalPrice)}
                  </Button>
                  <Button
                    onClick={handleClearCart}
                    variant="outline"
                    className="w-full border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    Clear Cart
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
      
      <CheckoutModal 
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
      />
    </Dialog>
  );
}
