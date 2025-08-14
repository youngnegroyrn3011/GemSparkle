import { type Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import { useCurrency } from "@/hooks/useCurrency";
import { ProductImageGallery } from "./ProductImageGallery";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { formatPrice } = useCurrency();

  const handleAddToCart = () => {
    if (!product.stock) {
      toast({
        title: t.outOfStock,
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
    <div className="product-card bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-soft-teal">
      <ProductImageGallery
        productId={product.id}
        productName={product.name}
        fallbackImage={product.imageUrl}
        className="relative aspect-square"
        price={product.price}
        showPriceOverlay={true}
        overlayPosition="bottom-right"
        overlayStyle="badge"
      />
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h4 className="text-xl font-serif font-semibold text-brown">{product.name}</h4>
          <Badge variant={product.stock ? "default" : "destructive"}>
            {product.stock ? t.inStock : t.outOfStock}
          </Badge>
        </div>
        <p className="text-brown opacity-70 mb-4 text-sm leading-relaxed">{product.description}</p>
        
        {/* Category and authenticity badge */}
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="text-xs border-soft-teal text-brown">
            {product.category}
          </Badge>
          <Badge variant="outline" className="text-xs bg-sage-green text-green-700 border-green-200">
            <i className="fas fa-check mr-1"></i>Certified
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-brown">
            {formatPrice(product.price)}
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={!product.stock}
            size="sm"
            className={`font-medium ${
              product.stock
                ? "bg-brown text-white hover:bg-charcoal"
                : "bg-gray-400 text-white cursor-not-allowed"
            }`}
          >
            {product.stock ? (
              <>
                <i className="fas fa-cart-plus mr-2"></i>{t.addToCart}
              </>
            ) : (
              <>
                <i className="fas fa-times mr-2"></i>{t.outOfStock}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
