import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslator } from '@/hooks/useTranslator';
import { useCurrency } from '@/hooks/useCurrency';
import type { UploadedImage } from '@shared/schema';
import PriceOverlayImage from './PriceOverlayImage';
import { 
  Search, Eye, Star, MapPin, Gem, 
  Phone, MessageCircle, Info, Sparkles
} from 'lucide-react';

/**
 * Public Gallery Component
 * 
 * Displays uploaded gemstone photos for website visitors with filtering,
 * search functionality, and WhatsApp integration for inquiries.
 */
export function PublicGallery() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const { translate } = useTranslator();
  const { formatPrice } = useCurrency();

  // Query for public images (all gemstones from database)
  const { data: allImages = [], isLoading } = useQuery({
    queryKey: ['/api/uploaded-images', { search: searchTerm, category: categoryFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter && categoryFilter !== 'all') params.append('category', categoryFilter);
      
      const url = `/api/uploaded-images${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch images');
      return response.json();
    }
  });

  // Filter images based on featured status
  const images = showFeaturedOnly 
    ? allImages.filter((img: UploadedImage) => img.featured)
    : allImages;

  // Track view when image is opened
  const handleImageClick = async (image: UploadedImage) => {
    setSelectedImage(image);
    
    // Track view
    try {
      await fetch(`/api/uploaded-images/${image.id}?track_view=true`);
    } catch (error) {
      console.error('Failed to track view:', error);
    }
  };

  const handleWhatsAppInquiry = (image: UploadedImage) => {
    const message = translate(
      `Hello! I'm interested in learning more about the ${image.name} from your gallery. Could you provide more details about this gemstone?`,
      'customer_service'
    );
    
    const whatsappUrl = `https://wa.me/4792825134?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const categories = [
    'gemstone', 'crystal', 'healing', 'birthstone', 'rare', 'raw', 
    'tumbled', 'jewelry', 'decorative', 'collection'
  ];

  return (
    <div className="py-12 bg-cream">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-serif font-bold text-brown mb-4">
            {translate('Gemstone Gallery', 'navigation')}
          </h2>
          <p className="text-lg text-brown opacity-80 max-w-2xl mx-auto">
            {translate('Explore our curated collection of exceptional gemstones and crystals from our database, each carefully selected for its unique beauty and metaphysical properties.')}
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 max-w-3xl mx-auto">
            {/* Search and Category Row */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder={translate('Search gemstones...', 'product')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-brown/20 focus:border-gold"
                  />
                </div>
              </div>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48 border-brown/20 focus:border-gold">
                  <SelectValue placeholder={translate('All Categories', 'product')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{translate('All Categories', 'product')}</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {translate(category, 'product')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Featured Filter Toggle */}
            <div className="flex justify-center">
              <div className="flex items-center gap-3 bg-white rounded-lg border border-brown/20 p-2">
                <Button
                  variant={!showFeaturedOnly ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowFeaturedOnly(false)}
                  className={!showFeaturedOnly ? "bg-brown text-white" : "text-brown border-brown/20"}
                >
                  <Gem className="w-4 h-4 mr-1" />
                  {translate('All Gemstones', 'product')} ({allImages.length})
                </Button>
                <Button
                  variant={showFeaturedOnly ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowFeaturedOnly(true)}
                  className={showFeaturedOnly ? "bg-gold text-white" : "text-gold border-gold/20"}
                >
                  <Star className="w-4 h-4 mr-1" />
                  {translate('Featured Only', 'product')} ({allImages.filter((img: UploadedImage) => img.featured).length})
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-beige rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-beige rounded mb-2" />
                  <div className="h-3 bg-beige rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Gallery Stats */}
        {!isLoading && images.length > 0 && (
          <div className="text-center mb-8">
            <div className="flex flex-wrap justify-center gap-4 text-sm text-brown/70">
              <span>
                {showFeaturedOnly 
                  ? `${images.length} ${translate('featured gemstones', 'product')}` 
                  : `${images.length} ${translate('gemstones available', 'product')}`
                }
              </span>
              <span>•</span>
              <span>{images.filter((img: UploadedImage) => img.stock).length} {translate('in stock', 'product')}</span>
              {!showFeaturedOnly && (
                <>
                  <span>•</span>
                  <span>{images.filter((img: UploadedImage) => img.featured).length} {translate('featured', 'product')}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Images Grid */}
        {!isLoading && (
          <>
            {images.length === 0 ? (
              <div className="text-center py-12">
                <Gem className="w-16 h-16 text-brown/40 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-brown mb-2">
                  {showFeaturedOnly 
                    ? translate('No featured gemstones found', 'product')
                    : translate('No gemstones found', 'product')
                  }
                </h3>
                <p className="text-brown/60">
                  {showFeaturedOnly 
                    ? translate('No featured gemstones match your search criteria', 'product')
                    : translate('Try adjusting your search or filters', 'product')
                  }
                </p>
                {showFeaturedOnly && allImages.length > 0 && (
                  <Button 
                    className="mt-4 bg-brown text-white hover:bg-brown/80"
                    onClick={() => setShowFeaturedOnly(false)}
                  >
                    {translate('View All Gemstones', 'product')}
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {images.map((image: UploadedImage) => (
                  <GalleryCard 
                    key={image.id}
                    image={image}
                    onClick={() => handleImageClick(image)}
                    onWhatsAppInquiry={() => handleWhatsAppInquiry(image)}
                    translate={translate}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Image Detail Modal */}
        {selectedImage && (
          <ImageDetailModal
            image={selectedImage}
            open={!!selectedImage}
            onClose={() => setSelectedImage(null)}
            onWhatsAppInquiry={() => handleWhatsAppInquiry(selectedImage)}
            translate={translate}
          />
        )}
      </div>
    </div>
  );
}

// Gallery Card Component
function GalleryCard({ 
  image, 
  onClick, 
  onWhatsAppInquiry,
  translate 
}: {
  image: UploadedImage;
  onClick: () => void;
  onWhatsAppInquiry: () => void;
  translate: (text: string, context?: string) => string;
}) {
  return (
    <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 border-brown/10 hover:border-gold/30">
      <div className="relative aspect-square overflow-hidden rounded-t-lg">
        {image.price ? (
          <PriceOverlayImage
            src={image.imageUrl}
            alt={image.name}
            price={image.price}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            overlayPosition="top-right"
            overlayStyle="subtle"
            onClick={onClick}
          />
        ) : (
          <img
            src={image.imageUrl}
            alt={image.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onClick={onClick}
          />
        )}
        
        {image.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-gold text-white">
              <Star className="w-3 h-3 mr-1" />
              {translate('Featured', 'product')}
            </Badge>
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Button
            size="sm"
            className="bg-white/90 text-brown hover:bg-white"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            <Eye className="w-4 h-4 mr-1" />
            {translate('View Details', 'product')}
          </Button>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-brown group-hover:text-gold transition-colors">
            {image.name}
          </h3>

          {image.description && (
            <p className="text-sm text-brown/70 line-clamp-2">
              {image.description}
            </p>
          )}

          <div className="flex flex-wrap gap-1">
            {image.category && (
              <Badge variant="outline" className="text-xs border-brown/20">
                {translate(image.category, 'product')}
              </Badge>
            )}
            {image.origin && (
              <Badge variant="outline" className="text-xs border-brown/20">
                <MapPin className="w-3 h-3 mr-1" />
                {image.origin}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center text-xs text-brown/60">
              <Eye className="w-3 h-3 mr-1" />
              {image.views || 0} {translate('views', 'product')}
            </div>
            

          </div>

          <Button
            size="sm"
            className="w-full bg-green-600 hover:bg-green-700 text-white mt-2"
            onClick={(e) => {
              e.stopPropagation();
              onWhatsAppInquiry();
            }}
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            {translate('Inquire via WhatsApp', 'customer_service')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Image Detail Modal Component
function ImageDetailModal({
  image,
  open,
  onClose,
  onWhatsAppInquiry,
  translate
}: {
  image: UploadedImage;
  open: boolean;
  onClose: () => void;
  onWhatsAppInquiry: () => void;
  translate: (text: string, context?: string) => string;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif text-brown">
            {image.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="aspect-square overflow-hidden rounded-lg">
            <img
              src={image.imageUrl}
              alt={image.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-4">
            {image.description && (
              <div>
                <h4 className="font-semibold text-brown mb-2">
                  {translate('Description', 'product')}
                </h4>
                <p className="text-brown/80">{image.description}</p>
              </div>
            )}

            {/* Specifications */}
            <div className="grid grid-cols-2 gap-4">
              {image.weight && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Weight', 'product')}
                  </h5>
                  <p className="text-brown">{image.weight}</p>
                </div>
              )}
              
              {image.dimensions && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Dimensions', 'product')}
                  </h5>
                  <p className="text-brown">{image.dimensions}</p>
                </div>
              )}
              
              {image.origin && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Origin', 'product')}
                  </h5>
                  <p className="text-brown">{image.origin}</p>
                </div>
              )}
              
              {image.hardness && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Hardness', 'product')}
                  </h5>
                  <p className="text-brown">{image.hardness}</p>
                </div>
              )}
              
              {image.treatment && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Treatment', 'product')}
                  </h5>
                  <p className="text-brown">{image.treatment}</p>
                </div>
              )}
              
              {image.certification && (
                <div>
                  <h5 className="font-medium text-brown/80">
                    {translate('Certification', 'product')}
                  </h5>
                  <p className="text-brown">{image.certification}</p>
                </div>
              )}
            </div>

            {/* Metaphysical Properties */}
            {image.metaphysicalProperties && (
              <div>
                <h4 className="font-semibold text-brown mb-2 flex items-center">
                  <Sparkles className="w-4 h-4 mr-1" />
                  {translate('Metaphysical Properties', 'product')}
                </h4>
                <p className="text-brown/80">{image.metaphysicalProperties}</p>
              </div>
            )}

            {/* Price and Actions */}
            <div className="border-t pt-4">
              {image.price && (
                <div className="text-2xl font-bold text-gold mb-4">
                  ${(image.price / 100).toFixed(2)}
                </div>
              )}
              
              <div className="space-y-2">
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  onClick={onWhatsAppInquiry}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {translate('Contact us on WhatsApp', 'customer_service')}
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full border-brown text-brown hover:bg-beige"
                  onClick={() => {
                    const phoneUrl = `tel:+4792825134`;
                    window.location.href = phoneUrl;
                  }}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {translate('Call Us', 'customer_service')} (+47 9282 5134)
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}