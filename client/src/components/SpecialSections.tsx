import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Gem, TrendingUp, Eye } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import SimplePriceOverlay from './SimplePriceOverlay';
import type { Product, CustomerReview } from '@shared/schema';

interface ProductWithReviews extends Product {
  reviews: CustomerReview[];
  averageRating: number;
  totalReviews: number;
  monthlyScore: number;
}

export default function SpecialSections() {
  const { formatPrice } = useCurrency();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { t } = useLanguage();

  // Fetch Fresh from the Mines products
  const { data: freshProducts, isLoading: loadingFresh } = useQuery({
    queryKey: ['/api/products/fresh-from-mines'],
    enabled: true,
  });

  // Fetch Bestseller of the Month products
  const { data: bestsellerProducts, isLoading: loadingBestsellers } = useQuery({
    queryKey: ['/api/products/bestseller-month'],
    enabled: true,
  });

  const handleAddToCart = (product: Product) => {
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
      sessionId: 'guest',
    });

    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart`,
    });
  };

  if (loadingFresh && loadingBestsellers) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 py-12">
      {/* Fresh from the Mines Section */}
      <section>
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Gem className="w-8 h-8 text-gold" />
            <h2 className="text-4xl font-serif font-bold text-brown">
              Fresh from the Mines
            </h2>
            <Gem className="w-8 h-8 text-gold" />
          </div>
          <p className="text-lg text-brown/80 max-w-2xl mx-auto">
            Discover our newest arrivals - recently unearthed gemstones with the most positive customer reviews
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(freshProducts as ProductWithReviews[] || []).slice(0, 6).map((product: ProductWithReviews) => (
            <FreshProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Bestseller of the Month Section */}
      <section>
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-gold" />
            <h2 className="text-4xl font-serif font-bold text-brown">
              Bestseller of the Month
            </h2>
            <TrendingUp className="w-8 h-8 text-gold" />
          </div>
          <p className="text-lg text-brown/80 max-w-2xl mx-auto">
            Our top-performing gemstones based on customer reviews, ratings, and satisfaction
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(bestsellerProducts as ProductWithReviews[] || []).slice(0, 8).map((product: ProductWithReviews) => (
            <BestsellerProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

// Fresh Product Card Component
function FreshProductCard({ 
  product, 
  onAddToCart 
}: { 
  product: ProductWithReviews;
  onAddToCart: (product: Product) => void;
}) {
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 border-brown/10 hover:border-gold/30 bg-gradient-to-br from-white to-cream/30">
      <div className="relative">
        <SimplePriceOverlay
          src={product.imageUrl}
          alt={product.name}
          price={product.price}
          className="aspect-square"
          overlayPosition="top-right"
          overlayStyle="subtle"
        />
        
        <div className="absolute top-2 left-2">
          <Badge className="bg-emerald-500 text-white">
            <Gem className="w-3 h-3 mr-1" />
            Fresh
          </Badge>
        </div>

        {product.reviews.length > 0 && (
          <div className="absolute bottom-2 left-2">
            <div className="flex items-center gap-1 bg-white/90 rounded-full px-2 py-1">
              <Star className="w-3 h-3 fill-gold text-gold" />
              <span className="text-xs font-medium text-brown">
                {product.averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-brown/70">
                ({product.totalReviews})
              </span>
            </div>
          </div>
        )}
      </div>

      <CardContent className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-serif font-semibold text-brown group-hover:text-gold transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-brown/70 mt-1 line-clamp-2">
              {product.description}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-gold">
              {formatPrice(product.price)}
            </div>
            <Badge variant={product.stock ? "default" : "destructive"}>
              {product.stock ? t.inStock : t.outOfStock}
            </Badge>
          </div>

          {product.reviews.length > 0 && (
            <div className="text-xs text-brown/60">
              Latest review: "{product.reviews[0]?.reviewText?.substring(0, 80)}..."
            </div>
          )}

          <Button
            onClick={() => onAddToCart(product)}
            disabled={!product.stock}
            className="w-full bg-gold hover:bg-gold/90 text-white"
          >
            {product.stock ? 'Add to Cart' : t.outOfStock}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Bestseller Product Card Component
function BestsellerProductCard({ 
  product, 
  onAddToCart 
}: { 
  product: ProductWithReviews;
  onAddToCart: (product: Product) => void;
}) {
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-brown/10 hover:border-gold/30">
      <div className="relative">
        <SimplePriceOverlay
          src={product.imageUrl}
          alt={product.name}
          price={product.price}
          className="aspect-square"
          overlayPosition="bottom-right"
          overlayStyle="badge"
        />
        
        <div className="absolute top-2 left-2">
          <Badge className="bg-gold text-white">
            <TrendingUp className="w-3 h-3 mr-1" />
            #1
          </Badge>
        </div>

        <div className="absolute top-2 right-2">
          <div className="flex items-center gap-1 bg-black/70 text-white rounded-full px-2 py-1 text-xs">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span>{product.averageRating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <h3 className="font-serif font-semibold text-brown group-hover:text-gold transition-colors line-clamp-1">
            {product.name}
          </h3>

          <div className="flex items-center justify-between">
            <div className="text-lg font-bold text-gold">
              {formatPrice(product.price)}
            </div>
            <div className="text-xs text-brown/60">
              {product.totalReviews} reviews
            </div>
          </div>

          <Button
            onClick={() => onAddToCart(product)}
            disabled={!product.stock}
            size="sm"
            className="w-full bg-gold hover:bg-gold/90 text-white"
          >
            {product.stock ? 'Add to Cart' : t.outOfStock}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}