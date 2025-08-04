import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import ProductCard from "@/components/ProductCard";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/hooks/useLanguage";
import { useCurrency } from "@/hooks/useCurrency";
import { type Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [wholesaleFormData, setWholesaleFormData] = useState({
    businessName: '',
    contactName: '',
    email: '',
    phone: '',
    businessType: '',
    taxId: '',
    message: ''
  });
  const [isWholesaleDialogOpen, setIsWholesaleDialogOpen] = useState(false);
  const { t } = useLanguage();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Wholesale functionality handlers
  const handleWholesaleFormChange = (field: string, value: string) => {
    setWholesaleFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWholesaleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/wholesale/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(wholesaleFormData)
      });

      if (response.ok) {
        toast({
          title: "Application Submitted",
          description: "Your wholesale application has been submitted successfully. We'll contact you within 48 hours.",
          variant: "default"
        });
        setIsWholesaleDialogOpen(false);
        setWholesaleFormData({
          businessName: '',
          contactName: '',
          email: '',
          phone: '',
          businessType: '',
          taxId: '',
          message: ''
        });
      } else {
        throw new Error('Failed to submit application');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCatalogDownload = (catalogType: string) => {
    // Simulate catalog download
    toast({
      title: "Catalog Download",
      description: `${catalogType} catalog is being prepared for download. Check your email in a few minutes.`,
      variant: "default"
    });
    
    // In a real implementation, this would trigger a file download or email
    const link = document.createElement('a');
    link.href = '#';
    link.download = `${catalogType.toLowerCase().replace(' ', '-')}-catalog.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleContactWholesale = () => {
    // WhatsApp integration for wholesale inquiries - Using Director's contact
    const message = encodeURIComponent("Hello! I'm interested in your wholesale gemstone collections. Could you please provide more information about your wholesale program?");
    const whatsappUrl = `https://wa.me/4792825134?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  // Gemstone showcase data using attached images
  const gemstoneShowcase = [
    {
      id: 1,
      name: "Charoite",
      image: "/attached_assets/Charoite_1754296426309.png",
      description: "Rare purple gemstone with silky luster",
      price: 28.50,
      origin: "Siberia, Russia"
    },
    {
      id: 2,
      name: "Citrine",
      image: "/attached_assets/Citrine_1754296426309.png",
      description: "Golden yellow quartz crystal",
      price: 19.95,
      origin: "Brazil"
    },
    {
      id: 3,
      name: "Phantom Quartz",
      image: "/attached_assets/Phantom quartz_1754296426310.png",
      description: "Clear quartz with internal phantom",
      price: 24.75,
      origin: "Arkansas, USA"
    },
    {
      id: 4,
      name: "Smoky Quartz",
      image: "/attached_assets/Smoky quartz_1754296426311.png",
      description: "Natural smoky brown quartz",
      price: 29.25,
      origin: "Madagascar"
    },
    {
      id: 5,
      name: "Agate",
      image: "/attached_assets/Agate_1754296426306.png",
      description: "Banded chalcedony with vibrant colors",
      price: 15.95,
      origin: "Morocco"
    },
    {
      id: 6,
      name: "Amber Red",
      image: "/attached_assets/Amber Red_1754296426307.png",
      description: "Fossilized tree resin with inclusions",
      price: 22.50,
      origin: "Baltic Region"
    },
    {
      id: 7,
      name: "Aquamarine",
      image: "/attached_assets/Aquamarine_1754296426308.png",
      description: "Light blue beryl crystal",
      price: 26.75,
      origin: "Pakistan"
    }
  ];

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % gemstoneShowcase.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [gemstoneShowcase.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % gemstoneShowcase.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + gemstoneShowcase.length) % gemstoneShowcase.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const categorizeProducts = (products: Product[]) => {
    const categories = {
      "Healing Stones": products.filter(p => p.category === "Healing Stones"),
      "Birthstones": products.filter(p => p.category === "Birthstones"),
      "Rare Specimens": products.filter(p => p.category === "Rare Specimens"),
      "Raw Crystals": products.filter(p => p.category === "Raw Crystals"),
    };
    return categories;
  };

  const getFilteredProducts = () => {
    if (!selectedCategory || !products) return products || [];
    return products.filter(p => p.category === selectedCategory);
  };

  const handleCategoryClick = (category: string) => {
    if (selectedCategory === category) {
      setSelectedCategory(null); // Clear filter if same category clicked
    } else {
      setSelectedCategory(category);
      // Scroll to products section
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Layout>
      {/* Promotional Banner - inspired by silverandgem clearance banner */}
      <section className="bg-dusty-pink border-b border-soft-teal">
        <div className="container mx-auto px-4 py-3">
          <div className="text-center">
            <span className="text-brown font-semibold text-lg">
              <i className="fas fa-star text-gold mr-2"></i>
              PREMIUM COLLECTION • 10% - 15% OFF SELECTED GEMSTONES
              <i className="fas fa-star text-gold ml-2"></i>
            </span>
          </div>
        </div>
      </section>

      {/* International Language Selection */}
      <section className="bg-gradient-to-r from-brown via-charcoal to-brown text-cream py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-serif font-bold mb-2 flex items-center gap-3">
                <i className="fas fa-globe text-gold"></i>
                Shop in Your Language
              </h3>
              <p className="text-cream/80 mb-4 md:mb-0">
                Serving customers worldwide from Kenya • Norway • South Africa
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <LanguageSelector variant="footer" showRegion={true} />
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-lg">🇰🇪</span>
                  <span>Kenya</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-lg">🇳🇴</span>
                  <span>Norway</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-lg">🇿🇦</span>
                  <span>South Africa</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-cream via-light-blue to-soft-teal py-20">
        <div className="absolute inset-0 opacity-5">
          <div className="w-full h-full bg-repeat" 
               style={{
                 backgroundImage: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><path d='M30 10l15 10v20l-15 10-15-10V20z' fill='%23D4A574'/></svg>")`
               }}>
          </div>
        </div>
        
        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl lg:text-6xl font-serif font-bold text-brown mb-6 leading-tight">
                {t.heroTitle}
                <span className="text-gold block">{t.heroSubtitle}</span>
                {t.heroTitleEnd}
              </h2>
              <p className="text-xl text-brown opacity-80 mb-8 leading-relaxed">
                {t.heroDescription}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-gold text-white px-8 py-4 rounded-lg hover:bg-bronze transition-all transform hover:scale-105 font-semibold"
                >
                  <i className="fas fa-gem mr-2"></i>{t.exploreCollection}
                </button>
                <button 
                  onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
                  className="border-2 border-gold text-gold px-8 py-4 rounded-lg hover:bg-gold hover:text-white transition-all font-semibold"
                >
                  <i className="fas fa-list mr-2"></i>{t.browseCategories}
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-beige to-cream rounded-xl p-4 text-center">
                    <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-gem text-blue-600 text-2xl"></i>
                    </div>
                    <h4 className="font-semibold text-brown">Premium Quality</h4>
                    <p className="text-sm text-brown opacity-70">Certified Authentic</p>
                  </div>
                  <div className="bg-gradient-to-br from-beige to-cream rounded-xl p-4 text-center">
                    <div className="w-16 h-16 mx-auto mb-3 bg-yellow-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-gem text-yellow-600 text-2xl"></i>
                    </div>
                    <h4 className="font-semibold text-brown">Rare Collection</h4>
                    <p className="text-sm text-brown opacity-70">Worldwide Sourcing</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gemstone Showcase Carousel */}
      <section className="py-16 bg-gradient-to-br from-sage-green to-light-blue">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-serif font-bold text-brown mb-3">Gemstone Showcase</h3>
            <p className="text-base text-brown opacity-70 max-w-2xl mx-auto">
              Discover the natural beauty and unique characteristics of our premium gemstone collection
            </p>
          </div>

          <div className="relative max-w-6xl mx-auto">
            {/* Main Carousel Container */}
            <div className="relative overflow-hidden rounded-2xl shadow-2xl bg-white">
              <div 
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {gemstoneShowcase.map((gemstone, index) => (
                  <div key={gemstone.id} className="w-full flex-shrink-0">
                    <div className="grid lg:grid-cols-2 gap-0 min-h-[500px]">
                      {/* Image Section */}
                      <div className="relative bg-gradient-to-br from-cream to-beige flex items-center justify-center p-8">
                        <div className="relative w-full max-w-md aspect-square">
                          <img
                            src={gemstone.image}
                            alt={gemstone.name}
                            className="w-full h-full object-contain rounded-xl shadow-lg transform hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='200' y='200' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%236b7280'%3EGemstone Image%3C/text%3E%3C/svg%3E";
                            }}
                          />
                          <div className="absolute -top-4 -right-4 bg-gold text-white px-3 py-1 rounded-full text-sm font-semibold">
                            {formatPrice(gemstone.price)}
                          </div>
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="flex items-center justify-center p-8 lg:p-12">
                        <div className="text-center lg:text-left max-w-md">
                          <h4 className="text-3xl font-serif font-bold text-brown mb-4">
                            {gemstone.name}
                          </h4>
                          <p className="text-lg text-brown opacity-80 mb-6 leading-relaxed">
                            {gemstone.description}
                          </p>
                          <div className="mb-6">
                            <div className="flex items-center justify-center lg:justify-start mb-2">
                              <i className="fas fa-map-marker-alt text-gold mr-2"></i>
                              <span className="text-brown font-medium">Origin: {gemstone.origin}</span>
                            </div>
                            <div className="flex items-center justify-center lg:justify-start">
                              <i className="fas fa-certificate text-gold mr-2"></i>
                              <span className="text-brown opacity-70">Certified Authentic</span>
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <button className="bg-gold text-white px-6 py-3 rounded-lg hover:bg-bronze transition-colors duration-300 font-semibold">
                              <i className="fas fa-shopping-cart mr-2"></i>
                              Add to Cart
                            </button>
                            <button className="border-2 border-gold text-gold px-6 py-3 rounded-lg hover:bg-gold hover:text-white transition-colors duration-300 font-semibold">
                              <i className="fas fa-eye mr-2"></i>
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <button 
              onClick={prevSlide}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white text-brown p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-10"
            >
              <i className="fas fa-chevron-left text-xl"></i>
            </button>
            <button 
              onClick={nextSlide}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white text-brown p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-10"
            >
              <i className="fas fa-chevron-right text-xl"></i>
            </button>

            {/* Slide Indicators */}
            <div className="flex justify-center mt-8 space-x-3">
              {gemstoneShowcase.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide 
                      ? "bg-gold scale-125" 
                      : "bg-white/60 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>

            {/* Slide Counter */}
            <div className="text-center mt-4">
              <span className="text-brown opacity-70 text-sm">
                {currentSlide + 1} of {gemstoneShowcase.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-serif font-bold text-brown mb-3">Featured Gemstones</h3>
            <p className="text-base text-brown opacity-70 max-w-2xl mx-auto">
              Explore our carefully curated selection of premium gemstones, each certified for authenticity and quality.
            </p>
          </div>

          {error && (
            <div className="text-center py-8">
              <p className="text-red-600">Failed to load products. Please try again later.</p>
            </div>
          )}

          {selectedCategory && (
            <div className="text-center mb-8">
              <div className="inline-flex items-center bg-gold/20 rounded-full px-6 py-3 border-2 border-gold">
                <i className="fas fa-filter text-gold mr-2"></i>
                <span className="text-brown font-semibold">Showing: {selectedCategory}</span>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="ml-3 text-brown hover:text-gold transition-colors"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-beige rounded-2xl overflow-hidden">
                  <Skeleton className="aspect-square w-full" />
                  <div className="p-6 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-8 w-20" />
                      <Skeleton className="h-10 w-32" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {getFilteredProducts().length > 0 ? (
                getFilteredProducts().map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <div className="bg-white rounded-lg p-8 border border-soft-teal">
                    <i className="fas fa-gem text-4xl text-gold mb-4"></i>
                    <h4 className="text-xl font-semibold text-brown mb-2">
                      {selectedCategory ? `No ${selectedCategory} Available` : 'No Products Available'}
                    </h4>
                    <p className="text-brown opacity-70 mb-4">
                      {selectedCategory 
                        ? `We don't currently have any ${selectedCategory.toLowerCase()} in stock. Please check back soon or explore other collections.`
                        : 'We are currently updating our inventory. Please check back soon.'
                      }
                    </p>
                    {selectedCategory && (
                      <button
                        onClick={() => setSelectedCategory(null)}
                        className="bg-gold text-white px-6 py-2 rounded-lg hover:bg-bronze transition-colors"
                      >
                        View All Products
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Gemstone Education & Insights Section */}
      <section className="py-16 bg-gradient-to-br from-cream to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-serif font-bold text-brown mb-4">Gemstone Insights & Education</h3>
            <p className="text-lg text-brown opacity-70 max-w-3xl mx-auto">
              Learn about the fascinating world of gemstones with detailed insights about formation, properties, and meanings.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            {/* Educational Content */}
            <div className="space-y-8">
              <div className="bg-white rounded-xl p-6 border-l-4 border-gold shadow-md">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mr-4">
                    <i className="fas fa-microscope text-white text-lg"></i>
                  </div>
                  <h4 className="text-xl font-semibold text-brown">How to Identify Authentic Gemstones</h4>
                </div>
                <p className="text-brown opacity-80 leading-relaxed">
                  Look for natural inclusions, check hardness ratings, examine color consistency, and request certification. 
                  Authentic gemstones have unique internal characteristics that synthetic stones lack.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border-l-4 border-bronze shadow-md">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-bronze rounded-full flex items-center justify-center mr-4">
                    <i className="fas fa-shield-alt text-white text-lg"></i>
                  </div>
                  <h4 className="text-xl font-semibold text-brown">Caring for Your Gemstones</h4>
                </div>
                <p className="text-brown opacity-80 leading-relaxed">
                  Store separately to prevent scratching, clean with soft brushes and mild soap, avoid harsh chemicals, 
                  and protect from extreme temperature changes to maintain their natural beauty.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 border-l-4 border-gold shadow-md">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mr-4">
                    <i className="fas fa-mountain text-white text-lg"></i>
                  </div>
                  <h4 className="text-xl font-semibold text-brown">Understanding Formation Origins</h4>
                </div>
                <p className="text-brown opacity-80 leading-relaxed">
                  Gemstones form over millions of years through geological processes involving heat, pressure, and mineral solutions. 
                  Each location produces unique characteristics visible in the crystal structure.
                </p>
              </div>
            </div>

            {/* Visual Feature */}
            <div className="relative">
              <div className="bg-gradient-to-br from-gold to-bronze rounded-2xl p-8 text-brown">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 mx-auto bg-white/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-gem text-4xl text-brown"></i>
                  </div>
                  <h4 className="text-2xl font-serif font-bold text-brown">Quality Guarantee</h4>
                  <p className="opacity-90 leading-relaxed text-brown">
                    Every gemstone in our collection comes with detailed certification including origin, 
                    treatment history, and authenticity verification from certified gemologists.
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-brown">100%</div>
                      <div className="text-sm opacity-80 text-brown">Authentic</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-brown">15+</div>
                      <div className="text-sm opacity-80 text-brown">Countries</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-brown">500+</div>
                      <div className="text-sm opacity-80 text-brown">Specimens</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Reference Guide */}
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h4 className="text-2xl font-serif font-bold text-brown text-center mb-8">Quick Reference: Mohs Hardness Scale</h4>
            <div className="grid md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-beige rounded-lg">
                <div className="text-2xl font-bold text-gold mb-2">7</div>
                <div className="text-sm font-semibold text-brown">Quartz</div>
                <div className="text-xs text-brown opacity-70">Most crystals</div>
              </div>
              <div className="text-center p-4 bg-beige rounded-lg">
                <div className="text-2xl font-bold text-gold mb-2">6-7</div>
                <div className="text-sm font-semibold text-brown">Charoite</div>
                <div className="text-xs text-brown opacity-70">Rare specimens</div>
              </div>
              <div className="text-center p-4 bg-beige rounded-lg">
                <div className="text-2xl font-bold text-gold mb-2">9</div>
                <div className="text-sm font-semibold text-brown">Sapphire</div>
                <div className="text-xs text-brown opacity-70">Premium gems</div>
              </div>
              <div className="text-center p-4 bg-beige rounded-lg">
                <div className="text-2xl font-bold text-gold mb-2">10</div>
                <div className="text-sm font-semibold text-brown">Diamond</div>
                <div className="text-xs text-brown opacity-70">Hardest natural</div>
              </div>
              <div className="text-center p-4 bg-beige rounded-lg">
                <div className="text-2xl font-bold text-gold mb-2">6.5-7</div>
                <div className="text-sm font-semibold text-brown">Citrine</div>
                <div className="text-xs text-brown opacity-70">Birthstones</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Seller of the Month */}
      <section className="py-16 bg-gradient-to-r from-gold/10 via-cream/50 to-bronze/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 bg-gold text-white px-6 py-2 rounded-full mb-4">
              <i className="fas fa-crown text-lg"></i>
              <span className="font-semibold">{t.language === 'es' ? 'Más Vendido del Mes' :
                t.language === 'fr' ? 'Meilleure Vente du Mois' :
                t.language === 'de' ? 'Bestseller des Monats' :
                t.language === 'no' ? 'Månedens Bestselger' :
                t.language === 'sw' ? 'Mauzo Bora ya Mwezi' :
                t.language === 'ar' ? 'الأكثر مبيعاً هذا الشهر' :
                t.language === 'zh' ? '本月最佳销售商品' :
                'Best Seller of the Month'}</span>
            </div>
            <h3 className="text-3xl font-serif font-bold text-brown mb-4">{t.language === 'es' ? 'Gema Premium Destacada' :
              t.language === 'fr' ? 'Pierre Précieuse Premium' :
              t.language === 'de' ? 'Premium Edelstein im Fokus' :
              t.language === 'no' ? 'Premium Edelstein i Fokus' :
              t.language === 'sw' ? 'Jiwe la Thamani la Kipekee' :
              t.language === 'ar' ? 'حجر كريم مميز فاخر' :
              t.language === 'zh' ? '精选优质宝石' :
              'Featured Premium Gemstone'}</h3>
            <p className="text-lg text-brown/80 max-w-2xl mx-auto">
              {t.language === 'es' ? 'Nuestra gema más popular este mes, amada por clientes de todo el mundo por su belleza excepcional y propiedades curativas.' :
               t.language === 'fr' ? 'Notre pierre précieuse la plus populaire ce mois-ci, aimée par les clients du monde entier pour sa beauté exceptionnelle et ses propriétés curatives.' :
               t.language === 'de' ? 'Unser beliebtester Edelstein diesen Monat, geliebt von Kunden weltweit für seine außergewöhnliche Schönheit und heilenden Eigenschaften.' :
               t.language === 'no' ? 'Vår mest populære edelstein denne måneden, elsket av kunder over hele verden for sin eksepsjonelle skjønnhet og helbredende egenskaper.' :
               t.language === 'sw' ? 'Jiwe letu maarufu zaidi mwezi huu, linapendwa na wateja duniani kote kwa uzuri wake wa kipekee na sifa za kuponya.' :
               t.language === 'ar' ? 'أكثر أحجارنا الكريمة شعبية هذا الشهر، محبوب من قبل العملاء في جميع أنحاء العالم لجماله الاستثنائي وخصائصه العلاجية.' :
               t.language === 'zh' ? '本月最受欢迎的宝石，因其卓越的美丽和治疗特性而受到全世界客户的喜爱。' :
               'Our most popular gemstone this month, loved by customers worldwide for its exceptional beauty and healing properties.'}
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="p-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-gold text-white px-3 py-1 rounded-full text-sm font-semibold">
                    #1 Bestseller
                  </span>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                    Limited Stock
                  </span>
                </div>
                <h4 className="text-3xl font-serif font-bold text-brown mb-3">Charoite Pair</h4>
                <p className="text-brown/70 mb-4 leading-relaxed">
                  Rare purple gemstone from Siberia, Russia. Known for its distinctive swirling patterns and powerful metaphysical properties. This exceptional pair shows remarkable color saturation and natural beauty.
                </p>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-2xl font-bold text-brown">$28.50</span>
                  <div className="flex items-center gap-1 text-gold">
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <span className="text-brown/60 ml-2">(47 reviews)</span>
                  </div>
                </div>
                <button className="w-full bg-brown text-white py-3 rounded-lg hover:bg-charcoal transition-all font-semibold">
                  <i className="fas fa-shopping-cart mr-2"></i>
                  Add to Cart - Free Shipping
                </button>
              </div>
              <div className="relative">
                <img
                  src="/attached_assets/Charoite_1754296426309.png"
                  alt="Charoite Pair - Best Seller"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  <i className="fas fa-fire mr-1"></i>Hot
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 bg-gradient-to-r from-soft-teal/20 via-light-blue/30 to-dusty-pink/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 bg-soft-teal text-white px-6 py-2 rounded-full mb-4">
              <i className="fas fa-sparkles text-lg"></i>
              <span className="font-semibold">{t.language === 'es' ? 'Nuevas Llegadas' :
                t.language === 'fr' ? 'Nouvelles Arrivées' :
                t.language === 'de' ? 'Neue Ankünfte' :
                t.language === 'no' ? 'Nye Ankomster' :
                t.language === 'sw' ? 'Vitu Vipya' :
                t.language === 'ar' ? 'وصولات جديدة' :
                t.language === 'zh' ? '新到货品' :
                'New Arrivals'}</span>
            </div>
            <h3 className="text-3xl font-serif font-bold text-brown mb-4">{t.language === 'es' ? 'Frescas de las Minas' :
              t.language === 'fr' ? 'Fraîches des Mines' :
              t.language === 'de' ? 'Frisch aus den Minen' :
              t.language === 'no' ? 'Ferske fra Gruvene' :
              t.language === 'sw' ? 'Safi kutoka Migodini' :
              t.language === 'ar' ? 'طازجة من المناجم' :
              t.language === 'zh' ? '刚从矿山开采' :
              'Fresh from the Mines'}</h3>
            <p className="text-lg text-brown/80 max-w-2xl mx-auto">
              {t.language === 'es' ? 'Las últimas adiciones a nuestra colección, con especímenes recién descubiertos y hallazgos raros de nuestra red global de proveedores confiables.' :
               t.language === 'fr' ? 'Derniers ajouts à notre collection, avec des spécimens nouvellement découverts et des trouvailles rares de notre réseau mondial de fournisseurs de confiance.' :
               t.language === 'de' ? 'Neueste Ergänzungen unserer Sammlung mit neu entdeckten Exemplaren und seltenen Funden aus unserem globalen Netzwerk vertrauenswürdiger Lieferanten.' :
               t.language === 'no' ? 'Siste tilføyelser til vår samling, med nylig oppdagede eksemplarer og sjeldne funn fra vårt globale nettverk av pålitelige leverandører.' :
               t.language === 'sw' ? 'Viungo vya hivi karibuni kwenye mkusanyiko wetu, vikiwa na viumbe vipya vilivyogunduliwa na vitu vya ajabu kutoka kwa mtandao wetu wa kimataifa wa wasambazaji wa kuaminika.' :
               t.language === 'ar' ? 'أحدث الإضافات إلى مجموعتنا، تضم عينات مكتشفة حديثاً ووجود نادر من شبكتنا العالمية للموردين الموثوقين.' :
               t.language === 'zh' ? '我们收藏中的最新添加，包含新发现的标本和来自我们全球可信供应商网络的稀有发现。' :
               'Latest additions to our collection, featuring newly discovered specimens and rare finds from our global network of trusted suppliers.'}
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-2xl transition-all">
              <div className="relative">
                <img
                  src="/attached_assets/Aquamarine_1754296426308.png"
                  alt="Aquamarine"
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                  NEW
                </div>
              </div>
              <div className="p-6">
                <h4 className="text-xl font-serif font-semibold text-brown mb-2">Aquamarine Crystal</h4>
                <p className="text-brown/60 text-sm mb-3">Clear blue beryl from Brazil</p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-brown">$34.95</span>
                  <button className="bg-soft-teal text-white px-4 py-2 rounded-lg hover:bg-brown transition-all text-sm">
                    View Details
                  </button>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-2xl transition-all">
              <div className="relative">
                <img
                  src="/attached_assets/Amber Red_1754296426307.png"
                  alt="Red Amber"
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                  NEW
                </div>
              </div>
              <div className="p-6">
                <h4 className="text-xl font-serif font-semibold text-brown mb-2">Red Amber</h4>
                <p className="text-brown/60 text-sm mb-3">Rare fossilized resin specimen</p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-brown">$42.00</span>
                  <button className="bg-soft-teal text-white px-4 py-2 rounded-lg hover:bg-brown transition-all text-sm">
                    View Details
                  </button>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-2xl transition-all">
              <div className="relative">
                <img
                  src="/attached_assets/Agate_1754296426306.png"
                  alt="Agate"
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                  NEW
                </div>
              </div>
              <div className="p-6">
                <h4 className="text-xl font-serif font-semibold text-brown mb-2">Banded Agate</h4>
                <p className="text-brown/60 text-sm mb-3">Natural banded chalcedony</p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-brown">$18.75</span>
                  <button className="bg-soft-teal text-white px-4 py-2 rounded-lg hover:bg-brown transition-all text-sm">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-8">
            <button className="bg-brown text-white px-8 py-3 rounded-lg hover:bg-charcoal transition-all font-semibold">
              <i className="fas fa-eye mr-2"></i>
              View All New Arrivals
            </button>
          </div>
        </div>
      </section>

      {/* Wholesale Catalog */}
      <section className="py-16 bg-gradient-to-br from-charcoal via-brown to-bronze text-cream">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 bg-gold text-brown px-6 py-2 rounded-full mb-4">
              <i className="fas fa-warehouse text-lg"></i>
              <span className="font-semibold">{t.language === 'es' ? 'División Mayorista' :
                t.language === 'fr' ? 'Division Grossiste' :
                t.language === 'de' ? 'Großhandelsabteilung' :
                t.language === 'no' ? 'Engros Avdeling' :
                t.language === 'sw' ? 'Idara ya Jumla' :
                t.language === 'ar' ? 'قسم الجملة' :
                t.language === 'zh' ? '批发部门' :
                'Wholesale Division'}</span>
            </div>
            <h3 className="text-3xl font-serif font-bold text-cream mb-4">{t.language === 'es' ? 'Catálogo Mayorista Profesional' :
              t.language === 'fr' ? 'Catalogue Grossiste Professionnel' :
              t.language === 'de' ? 'Professioneller Großhandelskatalog' :
              t.language === 'no' ? 'Profesjonell Engros Katalog' :
              t.language === 'sw' ? 'Katalogu ya Jumla ya Kitaaluma' :
              t.language === 'ar' ? 'كتالوج الجملة المهني' :
              t.language === 'zh' ? '专业批发目录' :
              'Professional Wholesale Catalog'}</h3>
            <p className="text-lg text-cream/80 max-w-2xl mx-auto">
              {t.language === 'es' ? 'Colecciones de gemas premium para diseñadores de joyas, coleccionistas y socios minoristas. Precios competitivos con garantías de autenticidad certificada.' :
               t.language === 'fr' ? 'Collections de pierres précieuses premium pour les créateurs de bijoux, collectionneurs et partenaires de vente au détail. Tarifs compétitifs avec garanties d\'authenticité certifiée.' :
               t.language === 'de' ? 'Premium-Edelstein-Kollektionen für Schmuckdesigner, Sammler und Einzelhandelspartner. Wettbewerbsfähige Preise mit zertifizierten Echtheit-Garantien.' :
               t.language === 'no' ? 'Premium edelstein-samlinger for smykkedesignere, samlere og detaljhandelspartnere. Konkurransedyktige priser med sertifiserte ekthet-garantier.' :
               t.language === 'sw' ? 'Mkusanyiko wa vito vya thamani vya juu kwa wabunifu wa mapambo, wakusanyaji, na washirika wa rejareja. Bei za ushindani na dhamana za uhakika wa ukweli.' :
               t.language === 'ar' ? 'مجموعات أحجار كريمة فاخرة لمصممي المجوهرات والجامعين وشركاء التجزئة. أسعار تنافسية مع ضمانات أصالة معتمدة.' :
               t.language === 'zh' ? '面向珠宝设计师、收藏家和零售合作伙伴的优质宝石收藏。竞争性价格，提供认证真品保证。' :
               'Premium gemstone collections for jewelry designers, collectors, and retail partners. Competitive pricing with certified authenticity guarantees.'}
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <div className="bg-cream/10 backdrop-blur-sm rounded-xl p-6 border border-gold/20 hover:border-gold/40 transition-all">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-gem text-brown text-2xl"></i>
                </div>
                <h4 className="text-xl font-serif font-semibold text-cream mb-2">Healing Stones Collection</h4>
                <p className="text-cream/70 text-sm">50+ varieties in bulk quantities</p>
              </div>
              <div className="space-y-2 text-sm text-cream/80 mb-4">
                <div className="flex justify-between">
                  <span>Minimum Order:</span>
                  <span className="text-gold">$500</span>
                </div>
                <div className="flex justify-between">
                  <span>Bulk Discount:</span>
                  <span className="text-gold">15-30%</span>
                </div>
                <div className="flex justify-between">
                  <span>Certification:</span>
                  <span className="text-gold">Included</span>
                </div>
              </div>
              <Button 
                onClick={() => handleCatalogDownload('Healing Stones Collection')}
                className="w-full bg-gold text-brown py-2 rounded-lg hover:bg-bronze hover:text-cream transition-all font-semibold"
              >
                <i className="fas fa-download mr-2"></i>
                Download Catalog
              </Button>
            </div>
            
            <div className="bg-cream/10 backdrop-blur-sm rounded-xl p-6 border border-gold/20 hover:border-gold/40 transition-all">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-star text-brown text-2xl"></i>
                </div>
                <h4 className="text-xl font-serif font-semibold text-cream mb-2">Rare Specimens</h4>
                <p className="text-cream/70 text-sm">Exclusive collector grade pieces</p>
              </div>
              <div className="space-y-2 text-sm text-cream/80 mb-4">
                <div className="flex justify-between">
                  <span>Minimum Order:</span>
                  <span className="text-gold">$1,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Bulk Discount:</span>
                  <span className="text-gold">20-40%</span>
                </div>
                <div className="flex justify-between">
                  <span>Certification:</span>
                  <span className="text-gold">Premium</span>
                </div>
              </div>
              <Button 
                onClick={() => handleCatalogDownload('Rare Specimens Collection')}
                className="w-full bg-gold text-brown py-2 rounded-lg hover:bg-bronze hover:text-cream transition-all font-semibold"
              >
                <i className="fas fa-download mr-2"></i>
                Download Catalog
              </Button>
            </div>
            
            <div className="bg-cream/10 backdrop-blur-sm rounded-xl p-6 border border-gold/20 hover:border-gold/40 transition-all">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-industry text-brown text-2xl"></i>
                </div>
                <h4 className="text-xl font-serif font-semibold text-cream mb-2">Raw Crystals</h4>
                <p className="text-cream/70 text-sm">Uncut specimens by the kilogram</p>
              </div>
              <div className="space-y-2 text-sm text-cream/80 mb-4">
                <div className="flex justify-between">
                  <span>Minimum Order:</span>
                  <span className="text-gold">$300</span>
                </div>
                <div className="flex justify-between">
                  <span>Bulk Discount:</span>
                  <span className="text-gold">10-25%</span>
                </div>
                <div className="flex justify-between">
                  <span>Certification:</span>
                  <span className="text-gold">Standard</span>
                </div>
              </div>
              <Button 
                onClick={() => handleCatalogDownload('Raw Crystals Collection')}
                className="w-full bg-gold text-brown py-2 rounded-lg hover:bg-bronze hover:text-cream transition-all font-semibold"
              >
                <i className="fas fa-download mr-2"></i>
                Download Catalog
              </Button>
            </div>
          </div>
          
          <div className="text-center mt-10">
            <div className="bg-cream/10 backdrop-blur-sm rounded-xl p-6 max-w-2xl mx-auto border border-gold/20">
              <h4 className="text-xl font-serif font-semibold text-cream mb-3">
                Become a Wholesale Partner
              </h4>
              <p className="text-cream/80 mb-4">
                Join our global network of trusted partners and access exclusive wholesale pricing, priority inventory, and dedicated support.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Dialog open={isWholesaleDialogOpen} onOpenChange={setIsWholesaleDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gold text-brown px-6 py-2 rounded-lg hover:bg-bronze hover:text-cream transition-all font-semibold">
                      <i className="fas fa-handshake mr-2"></i>
                      Apply for Wholesale Account
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-serif text-brown">Wholesale Partner Application</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleWholesaleSubmit} className="space-y-4 mt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="businessName">Business Name *</Label>
                          <Input
                            id="businessName"
                            value={wholesaleFormData.businessName}
                            onChange={(e) => handleWholesaleFormChange('businessName', e.target.value)}
                            required
                            placeholder="Your Company Name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="contactName">Contact Name *</Label>
                          <Input
                            id="contactName"
                            value={wholesaleFormData.contactName}
                            onChange={(e) => handleWholesaleFormChange('contactName', e.target.value)}
                            required
                            placeholder="Your Full Name"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            type="email"
                            value={wholesaleFormData.email}
                            onChange={(e) => handleWholesaleFormChange('email', e.target.value)}
                            required
                            placeholder="business@example.com"
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone Number *</Label>
                          <Input
                            id="phone"
                            value={wholesaleFormData.phone}
                            onChange={(e) => handleWholesaleFormChange('phone', e.target.value)}
                            required
                            placeholder="+1 (555) 123-4567"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="businessType">Business Type *</Label>
                          <Input
                            id="businessType"
                            value={wholesaleFormData.businessType}
                            onChange={(e) => handleWholesaleFormChange('businessType', e.target.value)}
                            required
                            placeholder="e.g., Jewelry Store, Online Retailer"
                          />
                        </div>
                        <div>
                          <Label htmlFor="taxId">Tax ID / Business Number</Label>
                          <Input
                            id="taxId"
                            value={wholesaleFormData.taxId}
                            onChange={(e) => handleWholesaleFormChange('taxId', e.target.value)}
                            placeholder="Optional"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="message">Tell us about your business</Label>
                        <Textarea
                          id="message"
                          value={wholesaleFormData.message}
                          onChange={(e) => handleWholesaleFormChange('message', e.target.value)}
                          placeholder="Describe your business, target market, and wholesale requirements..."
                          rows={3}
                        />
                      </div>
                      
                      <div className="flex gap-3 pt-4">
                        <Button type="submit" className="flex-1 bg-gold text-brown hover:bg-gold/90">
                          <i className="fas fa-paper-plane mr-2"></i>
                          Submit Application
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setIsWholesaleDialogOpen(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
                
                <Button 
                  onClick={handleContactWholesale}
                  className="border border-gold text-gold px-6 py-2 rounded-lg hover:bg-gold hover:text-brown transition-all font-semibold bg-transparent"
                >
                  <i className="fab fa-whatsapp mr-2"></i>
                  Contact Wholesale Team
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation - inspired by silverandgem layout */}
      <section className="py-12 bg-light-blue">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-serif font-bold text-brown mb-2">Quick Collection Access</h3>
            <p className="text-brown opacity-70">Click any category to filter products below</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div 
              onClick={() => handleCategoryClick("Healing Stones")}
              className={`bg-white rounded-lg p-6 text-center hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                selectedCategory === "Healing Stones" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
              }`}
            >
              <div className="mb-3">
                <i className={`fas fa-water text-2xl ${selectedCategory === "Healing Stones" ? "text-gold" : "text-blue-600"}`}></i>
              </div>
              <h4 className="font-semibold text-brown text-sm">HEALING STONES</h4>
              <p className="text-xs text-brown opacity-70 mt-1">Wellness & Spiritual</p>
              <p className="text-xs text-gold font-semibold mt-2">
                {categorizeProducts(products || [])["Healing Stones"]?.length || 0} items
              </p>
            </div>

            <div 
              onClick={() => handleCategoryClick("Birthstones")}
              className={`bg-white rounded-lg p-6 text-center hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                selectedCategory === "Birthstones" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
              }`}
            >
              <div className="mb-3">
                <i className={`fas fa-star text-2xl ${selectedCategory === "Birthstones" ? "text-gold" : "text-yellow-600"}`}></i>
              </div>
              <h4 className="font-semibold text-brown text-sm">BIRTHSTONES</h4>
              <p className="text-xs text-brown opacity-70 mt-1">Monthly Traditions</p>
              <p className="text-xs text-gold font-semibold mt-2">
                {categorizeProducts(products || [])["Birthstones"]?.length || 0} items
              </p>
            </div>

            <div 
              onClick={() => handleCategoryClick("Rare Specimens")}
              className={`bg-white rounded-lg p-6 text-center hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                selectedCategory === "Rare Specimens" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
              }`}
            >
              <div className="mb-3">
                <i className={`fas fa-gem text-2xl ${selectedCategory === "Rare Specimens" ? "text-gold" : "text-purple-600"}`}></i>
              </div>
              <h4 className="font-semibold text-brown text-sm">RARE SPECIMENS</h4>
              <p className="text-xs text-brown opacity-70 mt-1">Collector Grade</p>
              <p className="text-xs text-gold font-semibold mt-2">
                {categorizeProducts(products || [])["Rare Specimens"]?.length || 0} items
              </p>
            </div>

            <div 
              onClick={() => handleCategoryClick("Raw Crystals")}
              className={`bg-white rounded-lg p-6 text-center hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                selectedCategory === "Raw Crystals" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
              }`}
            >
              <div className="mb-3">
                <i className={`fas fa-leaf text-2xl ${selectedCategory === "Raw Crystals" ? "text-gold" : "text-green-600"}`}></i>
              </div>
              <h4 className="font-semibold text-brown text-sm">RAW CRYSTALS</h4>
              <p className="text-xs text-brown opacity-70 mt-1">Natural Formations</p>
              <p className="text-xs text-gold font-semibold mt-2">
                {categorizeProducts(products || [])["Raw Crystals"]?.length || 0} items
              </p>
            </div>
          </div>
          {selectedCategory && (
            <div className="text-center mt-6">
              <button
                onClick={() => setSelectedCategory(null)}
                className="bg-gold text-white px-6 py-2 rounded-lg hover:bg-bronze transition-colors duration-300"
              >
                <i className="fas fa-times mr-2"></i>Clear Filter
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Shop by Category Section */}
      <section id="categories" className="py-16 bg-sage-green">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-serif font-bold text-brown mb-3">Shop by Collection</h3>
            <p className="text-base text-brown opacity-70 max-w-2xl mx-auto">
              Discover gemstones by their unique properties, colors, and metaphysical benefits.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categorizeProducts(products || []).hasOwnProperty("Healing Stones") && (
              <div 
                onClick={() => handleCategoryClick("Healing Stones")}
                className={`bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                  selectedCategory === "Healing Stones" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
                }`}
              >
                <div className="aspect-square bg-light-blue rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
                  <img 
                    src="/attached_assets/Charoite_1754296426309.png" 
                    alt="Healing Stones - Charoite" 
                    className="w-full h-full object-cover rounded-lg hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div className={`hidden w-full h-full items-center justify-center bg-light-blue rounded-lg`}>
                    <i className={`fas fa-water text-3xl ${selectedCategory === "Healing Stones" ? "text-gold" : "text-blue-600"}`}></i>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-brown mb-2">Healing Stones</h4>
                <p className="text-brown opacity-70 text-sm mb-3">Gemstones for wellness and spiritual healing</p>
                <div className="text-gold font-semibold text-sm">
                  {categorizeProducts(products || [])["Healing Stones"]?.length || 0} Items
                </div>
              </div>
            )}

            {categorizeProducts(products || []).hasOwnProperty("Birthstones") && (
              <div 
                onClick={() => handleCategoryClick("Birthstones")}
                className={`bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                  selectedCategory === "Birthstones" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
                }`}
              >
                <div className="aspect-square bg-dusty-pink rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
                  <img 
                    src="/attached_assets/Citrine_1754296426309.png" 
                    alt="Birthstones - Citrine" 
                    className="w-full h-full object-cover rounded-lg hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div className={`hidden w-full h-full items-center justify-center bg-dusty-pink rounded-lg`}>
                    <i className={`fas fa-star text-3xl ${selectedCategory === "Birthstones" ? "text-gold" : "text-yellow-600"}`}></i>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-brown mb-2">Birthstones</h4>
                <p className="text-brown opacity-70 text-sm mb-3">Traditional monthly birthstone collection</p>
                <div className="text-gold font-semibold text-sm">
                  {categorizeProducts(products || [])["Birthstones"]?.length || 0} Items
                </div>
              </div>
            )}

            {categorizeProducts(products || []).hasOwnProperty("Rare Specimens") && (
              <div 
                onClick={() => handleCategoryClick("Rare Specimens")}
                className={`bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                  selectedCategory === "Rare Specimens" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
                }`}
              >
                <div className="aspect-square bg-light-blue rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
                  <img 
                    src="/attached_assets/Phantom quartz_1754296426310.png" 
                    alt="Rare Specimens - Phantom Quartz" 
                    className="w-full h-full object-cover rounded-lg hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div className={`hidden w-full h-full items-center justify-center bg-light-blue rounded-lg`}>
                    <i className={`fas fa-gem text-3xl ${selectedCategory === "Rare Specimens" ? "text-gold" : "text-purple-600"}`}></i>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-brown mb-2">Rare Specimens</h4>
                <p className="text-brown opacity-70 text-sm mb-3">Unique and collector-grade gemstones</p>
                <div className="text-gold font-semibold text-sm">
                  {categorizeProducts(products || [])["Rare Specimens"]?.length || 0} Items
                </div>
              </div>
            )}

            {categorizeProducts(products || []).hasOwnProperty("Raw Crystals") && (
              <div 
                onClick={() => handleCategoryClick("Raw Crystals")}
                className={`bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border-2 transform hover:scale-105 ${
                  selectedCategory === "Raw Crystals" ? "border-gold shadow-lg scale-105 bg-gold/10" : "border-soft-teal"
                }`}
              >
                <div className="aspect-square bg-sage-green rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
                  <img 
                    src="/attached_assets/Smoky quartz_1754296426311.png" 
                    alt="Raw Crystals - Smoky Quartz" 
                    className="w-full h-full object-cover rounded-lg hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div className={`hidden w-full h-full items-center justify-center bg-sage-green rounded-lg`}>
                    <i className={`fas fa-leaf text-3xl ${selectedCategory === "Raw Crystals" ? "text-gold" : "text-green-600"}`}></i>
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-brown mb-2">Raw Crystals</h4>
                <p className="text-brown opacity-70 text-sm mb-3">Natural unpolished crystal formations</p>
                <div className="text-gold font-semibold text-sm">
                  {categorizeProducts(products || [])["Raw Crystals"]?.length || 0} Items
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Information & Footer - inspired by silverandgem */}
      <section className="py-16 bg-gradient-to-r from-dusty-pink via-light-blue to-soft-teal border-t border-soft-teal">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-serif font-bold text-brown mb-3">Contact Our Gemstone Experts</h3>
            <p className="text-brown opacity-70 max-w-2xl mx-auto">
              Our knowledgeable team is here to help you find the perfect gemstone for your collection or special occasion.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 text-center">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-soft-teal">
              <div className="mb-4">
                <i className="fas fa-user-tie text-2xl text-brown"></i>
              </div>
              <h4 className="font-semibold text-brown mb-2">Managing Director</h4>
              <p className="text-brown text-sm font-medium mb-1">Kjellan Spinnargr</p>
              <p className="text-brown opacity-70 text-xs">Expert in rare gemstone authentication</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-soft-teal">
              <div className="mb-4">
                <i className="fas fa-user text-2xl text-brown"></i>
              </div>
              <h4 className="font-semibold text-brown mb-2">Assistant Manager</h4>
              <p className="text-brown text-sm font-medium mb-1">Belinda Nyapola</p>
              <p className="text-brown opacity-70 text-xs">Specialist in healing stones & birthstones</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-soft-teal md:col-span-2 lg:col-span-1">
              <div className="mb-4">
                <i className="fab fa-whatsapp text-2xl text-green-600"></i>
              </div>
              <h4 className="font-semibold text-brown mb-2">WhatsApp Customer Care</h4>
              <p className="text-brown text-sm font-medium mb-3">Direct line to our gemstone experts</p>
              <a 
                href="https://wa.me/4792825134?text=Hello%20Gem%20Passion!%20I%20need%20assistance%20with%20gemstone%20selection%20and%20would%20like%20to%20speak%20with%20your%20Managing%20Director%20Kjellan%20Spinnargr."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 text-sm font-medium"
              >
                <i className="fab fa-whatsapp mr-2"></i>
                Chat with Director
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dusty-pink py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h4 className="text-xl font-serif font-bold mb-4 text-brown">Gem Passion</h4>
              <p className="text-sm text-brown opacity-80 leading-relaxed">
                Premium gemstones and crystals sourced from around the world, each piece carefully selected for authenticity and quality.
              </p>
            </div>

            <div>
              <h5 className="font-semibold mb-4 text-brown">Collections</h5>
              <ul className="space-y-2 text-sm text-brown opacity-80">
                <li><a href="#" className="hover:text-bronze transition-colors">Healing Stones</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Birthstones</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Rare Specimens</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Raw Crystals</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4 text-brown">Customer Care</h5>
              <ul className="space-y-2 text-sm text-brown opacity-80">
                <li><a href="#" className="hover:text-bronze transition-colors">Authentication</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Care Instructions</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Return Policy</a></li>
                <li><a href="#" className="hover:text-bronze transition-colors">Gemstone Guide</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4 text-brown">Quality Guarantee</h5>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-brown opacity-80">
                  <i className="fas fa-shield-alt mr-2 text-gold"></i>
                  100% Authentic Gemstones
                </div>
                <div className="flex items-center text-sm text-brown opacity-80">
                  <i className="fas fa-certificate mr-2 text-gold"></i>
                  Professional Certification
                </div>
                <div className="flex items-center text-sm text-brown opacity-80">
                  <i className="fas fa-shipping-fast mr-2 text-gold"></i>
                  Secure Worldwide Shipping
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-soft-teal mt-8 pt-8 text-center">
            <p className="text-sm text-brown opacity-70">
              © 2025 Gem Passion. All rights reserved. • Premium Gemstones & Crystals
            </p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <a
          href="https://wa.me/4792825134?text=Hello%20Gem%20Passion!%20I%20need%20assistance%20with%20gemstone%20selection%20and%20would%20like%20to%20speak%20with%20your%20Managing%20Director%20Kjellan%20Spinnargr."
          target="_blank"
          rel="noopener noreferrer"
          className="group relative bg-green-600 hover:bg-green-700 text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 whatsapp-pulse hover:animate-none"
          title="Chat with our Managing Director on WhatsApp"
        >
          <i className="fab fa-whatsapp text-2xl"></i>
          
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-3 hidden group-hover:block">
            <div className="bg-brown text-white text-sm rounded-lg px-3 py-2 whitespace-nowrap shadow-lg">
              Chat with Director Kjellan
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-brown"></div>
            </div>
          </div>

          {/* Notification Badge */}
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold animate-bounce">
            !
          </div>
        </a>
      </div>
    </Layout>
  );
}
