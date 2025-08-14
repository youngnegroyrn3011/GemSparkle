import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CartModal from "./CartModal";
import AdminModal from "./AdminModal";
import { LanguageSelector } from "./LanguageSelector";
import { CurrencySelector } from "./CurrencySelector";
import { useCart } from "@/hooks/useCart";
import { useLanguage } from "@/hooks/useLanguage";
// Note: logoImage import removed since we'll use direct URL path

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { cartItems } = useCart();
  const { t } = useLanguage();

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false); // Close mobile menu after navigation
  };

  const handleMobileNavClick = (action: () => void) => {
    action();
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-soft-teal sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-16 h-12 flex items-center justify-center">
                <img 
                  src="/attached_assets/logo_1754296426310.png" 
                  alt="Gem Logo" 
                  className="h-10 w-auto object-contain"
                />
              </div>
              <h1 className="text-2xl font-serif font-bold text-brown">Passion</h1>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <Link 
                href="/" 
                className={`text-brown hover:text-bronze transition-colors font-medium ${location === '/' ? 'text-bronze' : ''}`}
              >
                {t.home}
              </Link>
              <Link 
                href="/gallery" 
                className={`text-brown hover:text-bronze transition-colors font-medium ${location === '/gallery' ? 'text-bronze' : ''}`}
              >
                Gallery
              </Link>
              <button 
                onClick={() => scrollToSection('products')}
                className="text-brown hover:text-bronze transition-colors font-medium"
              >
                {t.products}
              </button>
              <button 
                onClick={() => scrollToSection('categories')}
                className="text-brown hover:text-bronze transition-colors font-medium"
              >
                {t.categories}
              </button>
              <button 
                onClick={() => scrollToSection('footer')}
                className="text-brown hover:text-bronze transition-colors font-medium"
              >
                {t.contactUs}
              </button>
            </nav>

            {/* Language, Currency, Cart & Admin - Desktop */}
            <div className="hidden md:flex items-center space-x-2">
              <LanguageSelector variant="header" />
              <CurrencySelector />
              <Button
                variant="ghost"
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-brown hover:text-gold transition-colors"
              >
                <i className="fas fa-shopping-cart text-xl"></i>
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-gold text-white text-xs rounded-full w-5 h-5 flex items-center justify-center p-0">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
              <Button
                onClick={() => setAdminOpen(true)}
                className="bg-gold text-white hover:bg-bronze transition-colors font-medium"
              >
                <i className="fas fa-cog mr-2"></i>{t.admin}
              </Button>
            </div>

            {/* Mobile Menu Button & Cart */}
            <div className="flex md:hidden items-center space-x-2">
              <Button
                variant="ghost"
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-brown hover:text-gold transition-colors"
              >
                <i className="fas fa-shopping-cart text-lg"></i>
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-gold text-white text-xs rounded-full w-5 h-5 flex items-center justify-center p-0">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-brown hover:text-gold transition-colors"
              >
                <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}></i>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-soft-teal shadow-lg relative z-50 animate-in slide-in-from-top-2 duration-200">
            <div className="container mx-auto px-4 py-4">
              <nav className="space-y-4">
                <Link 
                  href="/" 
                  className={`block text-brown hover:text-bronze transition-colors font-medium py-2 border-b border-gray-100 ${location === '/' ? 'text-bronze' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <i className="fas fa-home mr-3 w-5"></i>
                  {t.home}
                </Link>
                <Link 
                  href="/gallery" 
                  className={`block text-brown hover:text-bronze transition-colors font-medium py-2 border-b border-gray-100 ${location === '/gallery' ? 'text-bronze' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <i className="fas fa-images mr-3 w-5"></i>
                  Gallery
                </Link>
                <button 
                  onClick={() => scrollToSection('products')}
                  className="block w-full text-left text-brown hover:text-bronze transition-colors font-medium py-2 border-b border-gray-100"
                >
                  <i className="fas fa-gem mr-3 w-5"></i>
                  {t.products}
                </button>
                <button 
                  onClick={() => scrollToSection('categories')}
                  className="block w-full text-left text-brown hover:text-bronze transition-colors font-medium py-2 border-b border-gray-100"
                >
                  <i className="fas fa-th-large mr-3 w-5"></i>
                  {t.categories}
                </button>
                
                {/* Quick Category Access for Mobile */}
                <div className="py-2 border-b border-gray-100">
                  <span className="text-sm text-brown/70 font-medium mb-2 block">Quick Category Access:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleMobileNavClick(() => {
                        scrollToSection('products');
                        // In a real implementation, this would trigger category filtering
                        console.log('Filter by healing stones');
                      })}
                      className="flex items-center gap-2 p-2 text-left text-sm text-brown hover:text-bronze hover:bg-cream rounded transition-colors"
                    >
                      <i className="fas fa-heart text-green-600"></i>
                      <span>Healing</span>
                    </button>
                    <button 
                      onClick={() => handleMobileNavClick(() => {
                        scrollToSection('products');
                        console.log('Filter by birthstones');
                      })}
                      className="flex items-center gap-2 p-2 text-left text-sm text-brown hover:text-bronze hover:bg-cream rounded transition-colors"
                    >
                      <i className="fas fa-birthday-cake text-purple-600"></i>
                      <span>Birthstones</span>
                    </button>
                    <button 
                      onClick={() => handleMobileNavClick(() => {
                        scrollToSection('products');
                        console.log('Filter by rare specimens');
                      })}
                      className="flex items-center gap-2 p-2 text-left text-sm text-brown hover:text-bronze hover:bg-cream rounded transition-colors"
                    >
                      <i className="fas fa-star text-gold"></i>
                      <span>Rare</span>
                    </button>
                    <button 
                      onClick={() => handleMobileNavClick(() => {
                        scrollToSection('products');
                        console.log('Filter by raw crystals');
                      })}
                      className="flex items-center gap-2 p-2 text-left text-sm text-brown hover:text-bronze hover:bg-cream rounded transition-colors"
                    >
                      <i className="fas fa-gem text-blue-600"></i>
                      <span>Crystals</span>
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => scrollToSection('footer')}
                  className="block w-full text-left text-brown hover:text-bronze transition-colors font-medium py-2 border-b border-gray-100"
                >
                  <i className="fas fa-envelope mr-3 w-5"></i>
                  {t.contactUs}
                </button>
                
                {/* Mobile Controls */}
                <div className="pt-4 space-y-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-brown font-medium">Language & Currency</span>
                  </div>
                  <div className="flex space-x-2">
                    <LanguageSelector variant="header" />
                    <CurrencySelector />
                  </div>
                  <Button
                    onClick={() => handleMobileNavClick(() => setAdminOpen(true))}
                    className="w-full bg-gold text-white hover:bg-bronze transition-colors font-medium"
                  >
                    <i className="fas fa-cog mr-2"></i>{t.admin}
                  </Button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </header>

      {/* Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-30 md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer id="footer" className="bg-brown text-beige py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-gold to-bronze rounded-full flex items-center justify-center">
                  <i className="fas fa-gem text-white text-lg"></i>
                </div>
                <h4 className="text-2xl font-serif font-bold">Gem Passion</h4>
              </div>
              <p className="opacity-80 leading-relaxed">
                {t.trustedSource}. {t.authenticGemstones}.
              </p>
            </div>

            {/* Language Selector */}
            <div>
              <LanguageSelector variant="footer" showRegion={true} />
              <div className="mt-6">
                <h5 className="text-sm font-semibold mb-3 opacity-80">Quick Links</h5>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/" className="opacity-70 hover:opacity-100 hover:text-gold transition-colors">{t.home}</Link></li>
                  <li><button onClick={() => scrollToSection('products')} className="opacity-70 hover:opacity-100 hover:text-gold transition-colors">{t.products}</button></li>
                  <li><button onClick={() => scrollToSection('categories')} className="opacity-70 hover:opacity-100 hover:text-gold transition-colors">{t.categories}</button></li>
                  <li><Link href="/admin" className="opacity-70 hover:opacity-100 hover:text-gold transition-colors">{t.admin} Panel</Link></li>
                </ul>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h5 className="text-lg font-semibold mb-6">{t.contactUs}</h5>
              <div className="space-y-4">
                {/* Norway Managing Director */}
                <div className="border-b border-beige border-opacity-20 pb-3">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-user-tie w-5 text-gold mr-3"></i>
                    <div>
                      <p className="font-medium">Kjellan Spinnargr</p>
                      <p className="text-sm opacity-80">Managing Director - Norway</p>
                    </div>
                  </div>
                  <div className="ml-8 space-y-1">
                    <div className="flex items-center">
                      <i className="fas fa-phone w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">+47 9282 5134</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fas fa-envelope w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">kjellan@gmx.com</span>
                    </div>
                  </div>
                </div>

                {/* Sweden Managing Director */}
                <div className="border-b border-beige border-opacity-20 pb-3">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-user-tie w-5 text-gold mr-3"></i>
                    <div>
                      <p className="font-medium">Gunnar Tångring</p>
                      <p className="text-sm opacity-80">Managing Director - Sweden</p>
                    </div>
                  </div>
                  <div className="ml-8 space-y-1">
                    <div className="flex items-center">
                      <i className="fas fa-phone w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">+46 73 594 04 73</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fas fa-envelope w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">gunnar_tangring@hotmail.com</span>
                    </div>
                  </div>
                </div>

                {/* South Africa Managing Director */}
                <div className="border-b border-beige border-opacity-20 pb-3">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-user-tie w-5 text-gold mr-3"></i>
                    <div>
                      <p className="font-medium">Belinda Nyapola</p>
                      <p className="text-sm opacity-80">Managing Director - South Africa</p>
                    </div>
                  </div>
                  <div className="ml-8">
                    <div className="flex items-center">
                      <i className="fas fa-envelope w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">yvonnshirley@gmail.com</span>
                    </div>
                  </div>
                </div>

                {/* Kenya Managing Director */}
                <div className="border-b border-beige border-opacity-20 pb-3">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-user-tie w-5 text-gold mr-3"></i>
                    <div>
                      <p className="font-medium">Nigel Odhiambo</p>
                      <p className="text-sm opacity-80">Managing Director - Kenya</p>
                    </div>
                  </div>
                  <div className="ml-8 space-y-1">
                    <div className="flex items-center">
                      <i className="fas fa-phone w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">0742480959</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fas fa-envelope w-4 text-gold mr-2"></i>
                      <span className="opacity-80 text-sm">nigelyrn6@gmail.com</span>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Contact */}
                <div className="pt-2">
                  <div className="flex items-center">
                    <i className="fab fa-whatsapp w-5 text-green-600 mr-3"></i>
                    <span className="opacity-80 text-sm">International WhatsApp: +47 9282 5134</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Location & Business Info */}
            <div>
              <h5 className="text-lg font-semibold mb-6">{t.locations}</h5>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center mb-2">
                    <i className="fas fa-map-marker-alt w-5 text-gold mr-3"></i>
                    <span className="font-medium">Norway Office</span>
                  </div>
                  <p className="text-sm opacity-80 ml-8">Oslo, Norway</p>
                  <p className="text-sm opacity-80 ml-8">Director: Kjellan Spinnargr</p>
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <i className="fas fa-map-marker-alt w-5 text-gold mr-3"></i>
                    <span className="font-medium">Sweden Office</span>
                  </div>
                  <p className="text-sm opacity-80 ml-8">Stockholm, Sweden</p>
                  <p className="text-sm opacity-80 ml-8">Director: Gunnar Tångring</p>
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <i className="fas fa-map-marker-alt w-5 text-gold mr-3"></i>
                    <span className="font-medium">South Africa Office</span>
                  </div>
                  <p className="text-sm opacity-80 ml-8">Cape Town, South Africa</p>
                  <p className="text-sm opacity-80 ml-8">Director: Belinda Nyapola</p>
                </div>
                <div>
                  <div className="flex items-center mb-2">
                    <i className="fas fa-map-marker-alt w-5 text-gold mr-3"></i>
                    <span className="font-medium">Kenya Office</span>
                  </div>
                  <p className="text-sm opacity-80 ml-8">Nairobi, Kenya</p>
                  <p className="text-sm opacity-80 ml-8">Director: Nigel Odhiambo</p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-beige border-opacity-20">
                  <p className="text-sm opacity-80">Registration No: 931 025082</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="border-t border-beige border-opacity-20 mt-12 pt-8 text-center">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="opacity-80 mb-4 md:mb-0">
                © 2024 Gem Passion. All rights reserved. | {t.authenticGemstones}
              </p>
              <div className="flex space-x-6">
                <a href="#" className="opacity-80 hover:opacity-100 hover:text-gold transition-colors">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" className="opacity-80 hover:opacity-100 hover:text-gold transition-colors">
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="#" className="opacity-80 hover:opacity-100 hover:text-gold transition-colors">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="opacity-80 hover:opacity-100 hover:text-gold transition-colors">
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CartModal open={cartOpen} onOpenChange={setCartOpen} />
      <AdminModal open={adminOpen} onOpenChange={setAdminOpen} />
    </div>
  );
}
