import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { type UploadedImage } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Gem, Heart, DollarSign, Eye, ShoppingCart } from "lucide-react";
import { useCurrency } from "@/hooks/useCurrency";

export default function Gallery() {
  const { formatPrice } = useCurrency();

  const { data: uploadedImages, isLoading } = useQuery<UploadedImage[]>({
    queryKey: ["/api/uploaded-images"],
  });

  // Filter only images that are in stock and have been published
  const availableImages = uploadedImages?.filter(image => 
    image.stock && image.price && image.name && !image.isProduct
  );

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-beige py-12">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
              <p className="mt-4 text-brown">Loading our gemstone gallery...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-beige">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-cream to-beige py-16">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center mb-4">
              <Gem className="h-8 w-8 text-gold mr-3" />
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-charcoal">
                Gemstone Gallery
              </h1>
            </div>
            <p className="text-xl text-brown opacity-80 max-w-2xl mx-auto">
              Discover our exquisite collection of handpicked gemstones and crystals, 
              each carefully selected for its unique beauty and metaphysical properties.
            </p>
            <div className="mt-6 flex items-center justify-center space-x-6 text-sm text-brown opacity-70">
              <div className="flex items-center">
                <Heart className="h-4 w-4 mr-1" />
                <span>Handpicked Collection</span>
              </div>
              <div className="flex items-center">
                <Eye className="h-4 w-4 mr-1" />
                <span>Authentic Specimens</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="py-16">
          <div className="container mx-auto px-4">
            {(!availableImages || availableImages.length === 0) ? (
              <div className="text-center py-16">
                <Gem className="h-16 w-16 text-gold mx-auto mb-6 opacity-50" />
                <h3 className="text-2xl font-serif font-bold text-charcoal mb-3">
                  Gallery Coming Soon
                </h3>
                <p className="text-brown opacity-70 max-w-md mx-auto">
                  We're currently curating our finest gemstone collection. 
                  Check back soon to discover extraordinary specimens.
                </p>
              </div>
            ) : (
              <>
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-serif font-bold text-charcoal mb-3">
                    Featured Gemstones
                  </h2>
                  <p className="text-brown opacity-70">
                    {availableImages.length} unique specimen{availableImages.length !== 1 ? 's' : ''} currently available
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {availableImages.map((image) => (
                    <Card key={image.id} className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-cream bg-white">
                      <div className="aspect-square relative overflow-hidden">
                        <img
                          src={image.imageUrl}
                          alt={image.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                        <div className="absolute top-3 right-3">
                          <Badge 
                            variant="default" 
                            className="bg-gold/90 text-charcoal backdrop-blur-sm"
                          >
                            In Stock
                          </Badge>
                        </div>
                        {image.category && (
                          <div className="absolute top-3 left-3">
                            <Badge 
                              variant="outline" 
                              className="bg-white/90 text-charcoal backdrop-blur-sm border-cream"
                            >
                              {image.category.charAt(0).toUpperCase() + image.category.slice(1)}
                            </Badge>
                          </div>
                        )}
                      </div>
                      
                      <CardContent className="p-6">
                        <h3 className="font-serif font-bold text-xl text-charcoal mb-2 line-clamp-1">
                          {image.name}
                        </h3>
                        
                        {image.description && (
                          <p className="text-brown opacity-80 text-sm mb-4 line-clamp-3">
                            {image.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center text-gold">
                            <DollarSign className="h-5 w-5 mr-1" />
                            <span className="font-bold text-xl">
                              {image.price ? formatPrice(image.price / 100) : 'Contact for Price'}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {/* WhatsApp Contact Button */}
                          <Button 
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => {
                              const message = `Hi! I'm interested in the ${image.name} from your gallery. Could you provide more details?`;
                              const whatsappUrl = `https://wa.me/4792825134?text=${encodeURIComponent(message)}`;
                              window.open(whatsappUrl, '_blank');
                            }}
                          >
                            <i className="fab fa-whatsapp mr-2"></i>
                            Inquire via WhatsApp
                          </Button>
                          
                          {/* View Details Button */}
                          <Button 
                            variant="outline" 
                            className="w-full border-gold text-gold hover:bg-gold hover:text-charcoal"
                            onClick={() => {
                              const message = `Hi! I'd like to learn more about the ${image.name}. Can you share additional details about its properties and origin?`;
                              const whatsappUrl = `https://wa.me/4792825134?text=${encodeURIComponent(message)}`;
                              window.open(whatsappUrl, '_blank');
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Request Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-gold/10 to-bronze/10 py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-serif font-bold text-charcoal mb-4">
              Looking for Something Specific?
            </h2>
            <p className="text-brown opacity-80 mb-8 max-w-2xl mx-auto">
              Can't find exactly what you're looking for? Our gemstone expert is here to help you 
              discover the perfect crystal for your collection or metaphysical journey.
            </p>
            <Button 
              size="lg"
              className="bg-gold hover:bg-bronze text-charcoal font-semibold px-8 py-3"
              onClick={() => {
                const message = "Hi! I'm looking for a specific gemstone. Could you help me find what I need?";
                const whatsappUrl = `https://wa.me/4792825134?text=${encodeURIComponent(message)}`;
                window.open(whatsappUrl, '_blank');
              }}
            >
              <i className="fab fa-whatsapp mr-2"></i>
              Contact Our Expert
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}