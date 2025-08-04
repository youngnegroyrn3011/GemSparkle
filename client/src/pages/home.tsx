import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import ProductCard from "@/components/ProductCard";
import { type Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: products, isLoading, error } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const categorizeProducts = (products: Product[]) => {
    const categories = {
      "Healing Stones": products.filter(p => p.category === "Healing Stones"),
      "Birthstones": products.filter(p => p.category === "Birthstones"),
      "Rare Specimens": products.filter(p => p.category === "Rare Specimens"),
      "Raw Crystals": products.filter(p => p.category === "Raw Crystals"),
    };
    return categories;
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-cream to-beige py-20">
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
                Discover the
                <span className="text-gold block">Natural Beauty</span>
                of Premium Gemstones
              </h2>
              <p className="text-xl text-brown opacity-80 mb-8 leading-relaxed">
                Handpicked collection of rare and exquisite gemstones, each telling its own unique story through millions of years of natural formation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-gold text-white px-8 py-4 rounded-lg hover:bg-bronze transition-all transform hover:scale-105 font-semibold"
                >
                  <i className="fas fa-gem mr-2"></i>Explore Collection
                </button>
                <button 
                  onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
                  className="border-2 border-gold text-gold px-8 py-4 rounded-lg hover:bg-gold hover:text-white transition-all font-semibold"
                >
                  <i className="fas fa-list mr-2"></i>Browse Categories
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

      {/* Featured Products */}
      <section id="products" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-serif font-bold text-brown mb-4">Featured Gemstones</h3>
            <p className="text-lg text-brown opacity-70 max-w-2xl mx-auto">
              Explore our carefully curated selection of premium gemstones, each certified for authenticity and quality.
            </p>
          </div>

          {error && (
            <div className="text-center py-8">
              <p className="text-red-600">Failed to load products. Please try again later.</p>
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
              {products?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gemstone Education & Insights Section */}
      <section className="py-20 bg-gradient-to-br from-cream to-white">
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
              <div className="bg-gradient-to-br from-gold to-bronze rounded-2xl p-8 text-white">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 mx-auto bg-white/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-gem text-4xl"></i>
                  </div>
                  <h4 className="text-2xl font-serif font-bold">Quality Guarantee</h4>
                  <p className="opacity-90 leading-relaxed">
                    Every gemstone in our collection comes with detailed certification including origin, 
                    treatment history, and authenticity verification from certified gemologists.
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">100%</div>
                      <div className="text-sm opacity-80">Authentic</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">15+</div>
                      <div className="text-sm opacity-80">Countries</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">500+</div>
                      <div className="text-sm opacity-80">Specimens</div>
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

      {/* Categories Section */}
      <section id="categories" className="py-20 bg-beige">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-serif font-bold text-brown mb-4">Shop by Category</h3>
            <p className="text-lg text-brown opacity-70 max-w-2xl mx-auto">
              Discover gemstones by their unique properties, colors, and metaphysical benefits.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <i className="fas fa-water text-blue-600 text-2xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-brown mb-2">Healing Stones</h4>
              <p className="text-brown opacity-70 text-sm">Gemstones for wellness and spiritual healing</p>
            </div>

            <div className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                <i className="fas fa-star text-yellow-600 text-2xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-brown mb-2">Birthstones</h4>
              <p className="text-brown opacity-70 text-sm">Traditional monthly birthstone collection</p>
            </div>

            <div className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                <i className="fas fa-gem text-purple-600 text-2xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-brown mb-2">Rare Specimens</h4>
              <p className="text-brown opacity-70 text-sm">Unique and collector-grade gemstones</p>
            </div>

            <div className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <i className="fas fa-leaf text-green-600 text-2xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-brown mb-2">Raw Crystals</h4>
              <p className="text-brown opacity-70 text-sm">Natural unpolished crystal formations</p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
