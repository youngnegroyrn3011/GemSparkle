import { type Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    if (!product.stock) {
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock",
        variant: "destructive",
      });
      return;
    }

    addToCart({
      productId: product.id,
      quantity: 1,
      sessionId: 'guest', // In a real app, this would be from session
    });

    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart`,
    });
  };

  return (
    <div className="product-card bg-beige rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
      <div className="aspect-square overflow-hidden bg-white">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        />
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h4 className="text-xl font-serif font-semibold text-brown">{product.name}</h4>
          <Badge variant={product.stock ? "default" : "destructive"}>
            {product.stock ? "In Stock" : "Out of Stock"}
          </Badge>
        </div>
        <p className="text-brown opacity-70 mb-4">{product.description}</p>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-gold">
            ${(product.price / 100).toFixed(2)}
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={!product.stock}
            className={`font-medium ${
              product.stock
                ? "bg-gold text-white hover:bg-bronze"
                : "bg-gray-400 text-white cursor-not-allowed"
            }`}
          >
            {product.stock ? (
              <>
                <i className="fas fa-cart-plus mr-2"></i>Add to Cart
              </>
            ) : (
              <>
                <i className="fas fa-times mr-2"></i>Out of Stock
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
